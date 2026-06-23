import { randomBytes } from 'node:crypto';
import { AuditAction, UserRole, UserStatus } from '../../generated/prisma/client.js';
import { HttpError } from '../../common/http-error.js';
import { httpStatus } from '../../common/http-status.js';
import type { AuthResponseDto, GoogleLoginDto, LoginDto, LogoutDto, RefreshTokenDto, RegisterDto } from '../dto/auth.dto.js';
import type { AuthContext, AuthUser } from '../types/auth.types.js';
import { AuditRepository } from '../repositories/audit.repository.js';
import { RefreshTokenRepository } from '../repositories/refresh-token.repository.js';
import { UserRepository } from '../repositories/user.repository.js';
import { PasswordService } from './password.service.js';
import { TokenService } from './token.service.js';
import { FirebaseAuthService } from './firebase-auth.service.js';

const toAuthUser = (user: {
  id: string;
  email: string;
  fullName: string;
  role: AuthUser['role'];
  status: AuthUser['status'];
}): AuthUser => ({
  id: user.id,
  email: user.email,
  fullName: user.fullName,
  role: user.role,
  status: user.status,
});

export class AuthService {
  constructor(
    private readonly userRepository = new UserRepository(),
    private readonly refreshTokenRepository = new RefreshTokenRepository(),
    private readonly auditRepository = new AuditRepository(),
    private readonly passwordService = new PasswordService(),
    private readonly tokenService = new TokenService(),
    private readonly firebaseAuthService = new FirebaseAuthService(),
  ) {}

  async register(dto: RegisterDto, context: AuthContext): Promise<AuthResponseDto> {
    const existingUser = await this.userRepository.findByEmail(dto.email);

    if (existingUser) {
      throw new HttpError(httpStatus.CONFLICT, 'EMAIL_ALREADY_REGISTERED', 'Email is already registered.');
    }

    const passwordHash = await this.passwordService.hashPassword(dto.password);
    const user = await this.userRepository.createUser({
      email: dto.email,
      passwordHash,
      fullName: dto.fullName,
      role: dto.role,
    });

    await this.auditRepository.create({
      actorId: user.id,
      action: AuditAction.REGISTER,
      entityType: 'User',
      entityId: user.id,
      description: 'User registered',
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });

    return this.issueAuthResponse(toAuthUser(user), context);
  }

  async login(dto: LoginDto, context: AuthContext): Promise<AuthResponseDto> {
    const user = await this.userRepository.findByEmail(dto.email);

    if (!user || user.deletedAt) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'INVALID_CREDENTIALS', 'Invalid email or password.');
    }

    const passwordMatches = await this.passwordService.verifyPassword(dto.password, user.passwordHash);

    if (!passwordMatches) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'INVALID_CREDENTIALS', 'Invalid email or password.');
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw new HttpError(httpStatus.FORBIDDEN, 'USER_NOT_ACTIVE', 'User account is not active.');
    }

    const updatedUser = await this.userRepository.updateLastLogin(user.id);

    await this.auditRepository.create({
      actorId: updatedUser.id,
      action: AuditAction.LOGIN,
      entityType: 'User',
      entityId: updatedUser.id,
      description: 'User logged in',
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });

    return this.issueAuthResponse(toAuthUser(updatedUser), context);
  }

  async loginWithGoogle(dto: GoogleLoginDto, context: AuthContext): Promise<AuthResponseDto> {
    const identity = await this.firebaseAuthService.verifyGoogleIdToken(dto.idToken);
    let user = await this.userRepository.findByEmail(identity.email);

    if (user?.deletedAt) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'USER_NOT_FOUND', 'This account is not available.');
    }

    if (!user) {
      const unusablePasswordHash = await this.passwordService.hashPassword(randomBytes(32).toString('hex'));
      user = await this.userRepository.createUser({
        email: identity.email,
        passwordHash: unusablePasswordHash,
        fullName: identity.fullName,
        role: UserRole.CANDIDATE,
      });

      await this.auditRepository.create({
        actorId: user.id,
        action: AuditAction.REGISTER,
        entityType: 'User',
        entityId: user.id,
        description: 'User registered with Google',
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
      });
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw new HttpError(httpStatus.FORBIDDEN, 'USER_NOT_ACTIVE', 'User account is not active.');
    }

    const updatedUser = await this.userRepository.updateLastLogin(user.id);

    await this.auditRepository.create({
      actorId: updatedUser.id,
      action: AuditAction.LOGIN,
      entityType: 'User',
      entityId: updatedUser.id,
      description: 'User logged in with Google',
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });

    return this.issueAuthResponse(toAuthUser(updatedUser), context);
  }

  async refreshToken(dto: RefreshTokenDto, context: AuthContext): Promise<AuthResponseDto> {
    let payload;

    try {
      payload = this.tokenService.verifyRefreshToken(dto.refreshToken);
    } catch {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'INVALID_REFRESH_TOKEN', 'Refresh token is invalid or expired.');
    }

    const storedToken = await this.refreshTokenRepository.findByTokenId(payload.jti);
    const incomingHash = this.tokenService.hashRefreshToken(dto.refreshToken);

    if (
      !storedToken ||
      storedToken.userId !== payload.sub ||
      storedToken.tokenHash !== incomingHash ||
      storedToken.revokedAt ||
      storedToken.expiresAt <= new Date() ||
      storedToken.user.deletedAt ||
      storedToken.user.status !== UserStatus.ACTIVE
    ) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'INVALID_REFRESH_TOKEN', 'Refresh token is invalid or expired.');
    }

    const authUser = toAuthUser(storedToken.user);
    const tokens = this.tokenService.createTokenPair(authUser);

    await this.refreshTokenRepository.revoke(storedToken.tokenId, {
      revokedByIp: context.ipAddress,
      replacedByTokenId: tokens.refreshTokenId,
    });

    await this.refreshTokenRepository.create({
      userId: authUser.id,
      tokenId: tokens.refreshTokenId,
      tokenHash: this.tokenService.hashRefreshToken(tokens.refreshToken),
      expiresAt: tokens.refreshTokenExpiresAt,
      createdByIp: context.ipAddress,
      userAgent: context.userAgent,
    });

    await this.auditRepository.create({
      actorId: authUser.id,
      action: AuditAction.REFRESH_TOKEN,
      entityType: 'RefreshToken',
      entityId: storedToken.id,
      description: 'Refresh token rotated',
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });

    return {
      user: authUser,
      tokens: {
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        accessTokenExpiresIn: tokens.accessTokenExpiresIn,
        refreshTokenExpiresIn: tokens.refreshTokenExpiresIn,
      },
    };
  }

  async logout(dto: LogoutDto, context: AuthContext): Promise<{ message: string }> {
    let payload;

    try {
      payload = this.tokenService.verifyRefreshToken(dto.refreshToken);
    } catch {
      return { message: 'Logged out successfully.' };
    }

    const storedToken = await this.refreshTokenRepository.findByTokenId(payload.jti);

    if (storedToken && !storedToken.revokedAt) {
      await this.refreshTokenRepository.revoke(storedToken.tokenId, {
        revokedByIp: context.ipAddress,
      });

      await this.auditRepository.create({
        actorId: storedToken.userId,
        action: AuditAction.LOGOUT,
        entityType: 'RefreshToken',
        entityId: storedToken.id,
        description: 'User logged out',
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
      });
    }

    return { message: 'Logged out successfully.' };
  }

  async getCurrentUser(userId: string): Promise<AuthUser> {
    const user = await this.userRepository.findById(userId);

    if (!user || user.deletedAt) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'USER_NOT_FOUND', 'Authenticated user was not found.');
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw new HttpError(httpStatus.FORBIDDEN, 'USER_NOT_ACTIVE', 'User account is not active.');
    }

    return toAuthUser(user);
  }

  private async issueAuthResponse(user: AuthUser, context: AuthContext): Promise<AuthResponseDto> {
    const tokens = this.tokenService.createTokenPair(user);

    await this.refreshTokenRepository.create({
      userId: user.id,
      tokenId: tokens.refreshTokenId,
      tokenHash: this.tokenService.hashRefreshToken(tokens.refreshToken),
      expiresAt: tokens.refreshTokenExpiresAt,
      createdByIp: context.ipAddress,
      userAgent: context.userAgent,
    });

    return {
      user,
      tokens: {
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        accessTokenExpiresIn: tokens.accessTokenExpiresIn,
        refreshTokenExpiresIn: tokens.refreshTokenExpiresIn,
      },
    };
  }
}

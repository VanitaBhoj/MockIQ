import { createHash, randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
import type { StringValue } from 'ms';
import { env } from '../../config/env.js';
import type { UserRole } from '../../generated/prisma/client.js';
import type { AuthUser, JwtPayload, RefreshJwtPayload, TokenPair } from '../types/auth.types.js';

const parseExpiryToDate = (expiresIn: string): Date => {
  const match = /^(\d+)([smhd])$/.exec(expiresIn);

  if (!match) {
    throw new Error(`Unsupported token expiry format: ${expiresIn}`);
  }

  const value = Number(match[1] ?? 0);
  const unit = match[2] as 's' | 'm' | 'h' | 'd';
  const multipliers: Record<typeof unit, number> = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };

  return new Date(Date.now() + value * multipliers[unit]);
};

export class TokenService {
  createTokenPair(user: Pick<AuthUser, 'id' | 'email' | 'role'>): TokenPair & { refreshTokenId: string; refreshTokenExpiresAt: Date } {
    const refreshTokenId = randomUUID();
    const accessOptions: jwt.SignOptions = {
      subject: user.id,
      expiresIn: env.JWT_ACCESS_EXPIRES_IN as StringValue,
    };
    const refreshOptions: jwt.SignOptions = {
      subject: user.id,
      jwtid: refreshTokenId,
      expiresIn: env.JWT_REFRESH_EXPIRES_IN as StringValue,
    };

    const accessToken = jwt.sign(
      {
        email: user.email,
        role: user.role,
        type: 'access',
      } satisfies Omit<JwtPayload, 'sub'>,
      env.JWT_ACCESS_SECRET,
      accessOptions,
    );

    const refreshToken = jwt.sign(
      {
        email: user.email,
        role: user.role,
        type: 'refresh',
      } satisfies Omit<JwtPayload, 'sub' | 'jti'>,
      env.JWT_REFRESH_SECRET,
      refreshOptions,
    );

    return {
      accessToken,
      refreshToken,
      accessTokenExpiresIn: env.JWT_ACCESS_EXPIRES_IN,
      refreshTokenExpiresIn: env.JWT_REFRESH_EXPIRES_IN,
      refreshTokenId,
      refreshTokenExpiresAt: parseExpiryToDate(env.JWT_REFRESH_EXPIRES_IN),
    };
  }

  verifyAccessToken(token: string): JwtPayload {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as jwt.JwtPayload;

    if (payload.type !== 'access' || typeof payload.sub !== 'string') {
      throw new Error('Invalid access token');
    }

    return {
      sub: payload.sub,
      email: String(payload.email),
      role: payload.role as UserRole,
      type: 'access',
    };
  }

  verifyRefreshToken(token: string): RefreshJwtPayload {
    const payload = jwt.verify(token, env.JWT_REFRESH_SECRET) as jwt.JwtPayload;

    if (payload.type !== 'refresh' || typeof payload.sub !== 'string' || typeof payload.jti !== 'string') {
      throw new Error('Invalid refresh token');
    }

    return {
      sub: payload.sub,
      email: String(payload.email),
      role: payload.role as UserRole,
      type: 'refresh',
      jti: payload.jti,
    };
  }

  hashRefreshToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}

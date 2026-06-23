import type { RequestHandler } from 'express';
import { HttpError } from '../../common/http-error.js';
import { httpStatus } from '../../common/http-status.js';
import { UserStatus } from '../../generated/prisma/client.js';
import { UserRepository } from '../repositories/user.repository.js';
import { TokenService } from '../services/token.service.js';

const tokenService = new TokenService();
const userRepository = new UserRepository();

export const authenticate: RequestHandler = async (req, _res, next) => {
  try {
    const authorizationHeader = req.header('Authorization');
    const [scheme, token] = authorizationHeader?.split(' ') ?? [];

    if (scheme !== 'Bearer' || !token) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_TOKEN_MISSING', 'Bearer access token is required.');
    }

    const payload = tokenService.verifyAccessToken(token);
    const user = await userRepository.findById(payload.sub);

    if (!user || user.deletedAt) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_USER_NOT_FOUND', 'Authenticated user was not found.');
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw new HttpError(httpStatus.FORBIDDEN, 'AUTH_USER_NOT_ACTIVE', 'User account is not active.');
    }

    req.user = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      status: user.status,
    };

    next();
  } catch (error) {
    if (error instanceof HttpError) {
      next(error);
      return;
    }

    next(new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_TOKEN_INVALID', 'Access token is invalid or expired.'));
  }
};

export const requireAuth = authenticate;

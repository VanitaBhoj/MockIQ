import type { Request } from 'express';
import { successResponse } from '../../common/api-response.js';
import { httpStatus } from '../../common/http-status.js';
import { asyncHandler } from '../../utils/async-handler.js';
import { AuthService } from '../services/auth.service.js';

const getAuthContext = (req: Request) => ({
  ipAddress: req.ip || req.socket.remoteAddress,
  userAgent: req.header('User-Agent'),
});

export class AuthController {
  constructor(private readonly authService = new AuthService()) {}

  register = asyncHandler(async (req, res) => {
    const result = await this.authService.register(req.body, getAuthContext(req));

    res.status(httpStatus.CREATED).json(
      successResponse(result, {
        requestId: req.requestId,
      }),
    );
  });

  login = asyncHandler(async (req, res) => {
    const result = await this.authService.login(req.body, getAuthContext(req));

    res.status(httpStatus.OK).json(
      successResponse(result, {
        requestId: req.requestId,
      }),
    );
  });

  googleLogin = asyncHandler(async (req, res) => {
    const result = await this.authService.loginWithGoogle(req.body, getAuthContext(req));

    res.status(httpStatus.OK).json(
      successResponse(result, {
        requestId: req.requestId,
      }),
    );
  });

  logout = asyncHandler(async (req, res) => {
    const result = await this.authService.logout(req.body, getAuthContext(req));

    res.status(httpStatus.OK).json(
      successResponse(result, {
        requestId: req.requestId,
      }),
    );
  });

  refreshToken = asyncHandler(async (req, res) => {
    const result = await this.authService.refreshToken(req.body, getAuthContext(req));

    res.status(httpStatus.OK).json(
      successResponse(result, {
        requestId: req.requestId,
      }),
    );
  });

  me = asyncHandler(async (req, res) => {
    const userId = req.user?.id;

    if (!userId) {
      res.status(httpStatus.UNAUTHORIZED).json({
        data: null,
        meta: { requestId: req.requestId },
        error: {
          code: 'AUTH_REQUIRED',
          message: 'Authentication is required.',
        },
      });
      return;
    }

    const user = await this.authService.getCurrentUser(userId);

    res.status(httpStatus.OK).json(
      successResponse(user, {
        requestId: req.requestId,
      }),
    );
  });
}

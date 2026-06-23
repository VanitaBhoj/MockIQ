import type { Request } from 'express';
import { successResponse } from '../../../common/api-response.js';
import { HttpError } from '../../../common/http-error.js';
import { httpStatus } from '../../../common/http-status.js';
import { asyncHandler } from '../../../utils/async-handler.js';
import { ProfileService } from '../services/profile.service.js';

const getAuthContext = (req: Request) => ({
  ipAddress: req.ip || req.socket.remoteAddress,
  userAgent: req.header('User-Agent'),
});

export class ProfileController {
  constructor(private readonly profileService = new ProfileService()) {}

  getProfile = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const profile = await this.profileService.getProfile(req.user.id);

    res.status(httpStatus.OK).json(
      successResponse(profile, {
        requestId: req.requestId,
      }),
    );
  });

  updateProfile = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const profile = await this.profileService.updateProfile(req.user.id, req.body, getAuthContext(req));

    res.status(httpStatus.OK).json(
      successResponse(profile, {
        requestId: req.requestId,
      }),
    );
  });
}

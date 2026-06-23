import type { Request } from 'express';
import { successResponse } from '../../../common/api-response.js';
import { HttpError } from '../../../common/http-error.js';
import { httpStatus } from '../../../common/http-status.js';
import { asyncHandler } from '../../../utils/async-handler.js';
import { InterviewSessionSetupService } from '../services/interview-session-setup.service.js';

const getAuthContext = (req: Request) => ({
  ipAddress: req.ip || req.socket.remoteAddress,
  userAgent: req.header('User-Agent'),
});

export class InterviewSessionSetupController {
  constructor(private readonly setupService = new InterviewSessionSetupService()) {}

  setupSession = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const session = await this.setupService.setupSession(req.user.id, req.user.role, req.body, getAuthContext(req));

    res.status(httpStatus.CREATED).json(
      successResponse(session, {
        requestId: req.requestId,
      }),
    );
  });
}

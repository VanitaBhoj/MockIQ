import type { Request } from 'express';
import { successResponse } from '../../../common/api-response.js';
import { HttpError } from '../../../common/http-error.js';
import { httpStatus } from '../../../common/http-status.js';
import { asyncHandler } from '../../../utils/async-handler.js';
import { ResumeService } from '../services/resume.service.js';

const getAuthContext = (req: Request) => ({
  ipAddress: req.ip || req.socket.remoteAddress,
  userAgent: req.header('User-Agent'),
});

export class ResumeController {
  constructor(private readonly resumeService = new ResumeService()) {}

  uploadResume = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const result = await this.resumeService.uploadAndAnalyzeResume(
      req.user.id,
      req.user.role,
      req.file,
      typeof req.body.resumeText === 'string' ? req.body.resumeText : undefined,
      getAuthContext(req),
    );

    res.status(httpStatus.CREATED).json(successResponse(result, { requestId: req.requestId }));
  });

  getAnalysis = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const result = await this.resumeService.getAnalysis(
      req.user.id,
      req.user.role,
      typeof req.query.resumeUploadId === 'string' ? req.query.resumeUploadId : undefined,
    );

    res.status(httpStatus.OK).json(successResponse(result, { requestId: req.requestId }));
  });

  analyzeResumeText = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const result = await this.resumeService.analyzeResumeText(req.user.id, req.user.role, req.body.resumeText);

    res.status(httpStatus.OK).json({ success: true, data: result });
  });
}

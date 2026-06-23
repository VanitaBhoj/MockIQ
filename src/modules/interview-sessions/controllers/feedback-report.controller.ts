import type { Request } from 'express';
import { successResponse } from '../../../common/api-response.js';
import { HttpError } from '../../../common/http-error.js';
import { httpStatus } from '../../../common/http-status.js';
import { asyncHandler } from '../../../utils/async-handler.js';
import { FeedbackReportService } from '../services/feedback-report.service.js';

const getAuthContext = (req: Request) => ({
  ipAddress: req.ip || req.socket.remoteAddress,
  userAgent: req.header('User-Agent'),
});

export class FeedbackReportController {
  constructor(private readonly reportService = new FeedbackReportService()) {}

  generateReport = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const report = await this.reportService.generateReport(
      req.params.sessionId as string,
      req.user.id,
      req.user.role,
      getAuthContext(req),
    );

    res.status(httpStatus.CREATED).json(successResponse(report, { requestId: req.requestId }));
  });

  getReport = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const report = await this.reportService.getReport(req.params.sessionId as string, req.user.id, req.user.role);

    res.status(httpStatus.OK).json(successResponse(report, { requestId: req.requestId }));
  });
}

import { successResponse } from '../../../common/api-response.js';
import { HttpError } from '../../../common/http-error.js';
import { httpStatus } from '../../../common/http-status.js';
import { asyncHandler } from '../../../utils/async-handler.js';
import { AnalyticsService } from '../services/analytics.service.js';

export class AnalyticsController {
  constructor(private readonly analyticsService = new AnalyticsService()) {}

  getScoreTrend = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const data = await this.analyticsService.getScoreTrend(req.user.id, req.user.role, req.query);
    res.status(httpStatus.OK).json(successResponse(data, { requestId: req.requestId }));
  });

  getInterviewTrend = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const data = await this.analyticsService.getInterviewTrend(req.user.id, req.user.role, req.query);
    res.status(httpStatus.OK).json(successResponse(data, { requestId: req.requestId }));
  });

  getCategoryPerformance = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const data = await this.analyticsService.getCategoryPerformance(req.user.id, req.user.role, req.query);
    res.status(httpStatus.OK).json(successResponse(data, { requestId: req.requestId }));
  });

  getPracticeProgress = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const data = await this.analyticsService.getPracticeProgress(req.user.id, req.user.role, req.query);
    res.status(httpStatus.OK).json(successResponse(data, { requestId: req.requestId }));
  });
}

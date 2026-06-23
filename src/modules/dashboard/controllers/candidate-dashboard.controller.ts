import { successResponse } from '../../../common/api-response.js';
import { HttpError } from '../../../common/http-error.js';
import { httpStatus } from '../../../common/http-status.js';
import { asyncHandler } from '../../../utils/async-handler.js';
import { CandidateDashboardService } from '../services/candidate-dashboard.service.js';

export class CandidateDashboardController {
  constructor(private readonly dashboardService = new CandidateDashboardService()) {}

  getDashboard = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const dashboard = await this.dashboardService.getCandidateDashboard(req.user.id, req.user.role, req.query);

    res.status(httpStatus.OK).json(successResponse(dashboard, { requestId: req.requestId }));
  });
}

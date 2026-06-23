import type { Request } from 'express';
import { successResponse } from '../../../common/api-response.js';
import { HttpError } from '../../../common/http-error.js';
import { httpStatus } from '../../../common/http-status.js';
import { asyncHandler } from '../../../utils/async-handler.js';
import { OperationalDashboardService } from '../services/operational-dashboard.service.js';

const getAuthContext = (req: Request) => ({
  ipAddress: req.ip || req.socket.remoteAddress,
  userAgent: req.header('User-Agent'),
});

export class OperationalDashboardController {
  constructor(private readonly operationalDashboardService = new OperationalDashboardService()) {}

  getCoachDashboard = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const dashboard = await this.operationalDashboardService.getCoachDashboard(
      req.user.id,
      req.user.role,
      req.query,
      getAuthContext(req),
    );

    res.status(httpStatus.OK).json(successResponse(dashboard, { requestId: req.requestId }));
  });

  getAdminDashboard = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const dashboard = await this.operationalDashboardService.getAdminDashboard(req.user.id, req.user.role, getAuthContext(req));

    res.status(httpStatus.OK).json(successResponse(dashboard, { requestId: req.requestId }));
  });
}

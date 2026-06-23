import type { RequestHandler } from 'express';
import { successResponse } from '../../common/api-response.js';
import { httpStatus } from '../../common/http-status.js';
import { asyncHandler } from '../../utils/async-handler.js';
import { HealthService } from './health.service.js';

export class HealthController {
  constructor(private readonly healthService = new HealthService()) {}

  getHealth: RequestHandler = asyncHandler(async (req, res) => {
    const health = await this.healthService.getHealth();

    res.status(httpStatus.OK).json(
      successResponse(health, {
        requestId: req.requestId,
      }),
    );
  });
}

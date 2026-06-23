import type { Request } from 'express';
import { successResponse } from '../../common/api-response.js';
import { HttpError } from '../../common/http-error.js';
import { httpStatus } from '../../common/http-status.js';
import { asyncHandler } from '../../utils/async-handler.js';
import type { GenerateAIPracticePlanRequestDto } from '../dto/ai-practice-plan.dto.js';
import { AIPracticePlanGenerationService } from '../services/ai-practice-plan-generation.service.js';

const getAuthContext = (req: Request) => ({
  ipAddress: req.ip || req.socket.remoteAddress,
  userAgent: req.header('User-Agent'),
});

export class AIPracticePlanController {
  constructor(private readonly aiPracticePlanGenerationService = new AIPracticePlanGenerationService()) {}

  generatePracticePlan = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const result = await this.aiPracticePlanGenerationService.generatePracticePlan(
      req.params.sessionId as string,
      req.user.id,
      req.user.role,
      req.body as GenerateAIPracticePlanRequestDto,
      getAuthContext(req),
    );

    res.status(httpStatus.CREATED).json(successResponse(result, { requestId: req.requestId }));
  });
}

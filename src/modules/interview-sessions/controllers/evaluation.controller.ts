import type { Request } from 'express';
import { successResponse } from '../../../common/api-response.js';
import { HttpError } from '../../../common/http-error.js';
import { httpStatus } from '../../../common/http-status.js';
import { asyncHandler } from '../../../utils/async-handler.js';
import { EvaluationService } from '../services/evaluation.service.js';

const getAuthContext = (req: Request) => ({
  ipAddress: req.ip || req.socket.remoteAddress,
  userAgent: req.header('User-Agent'),
});

export class EvaluationController {
  constructor(private readonly evaluationService = new EvaluationService()) {}

  evaluateSession = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const evaluation = await this.evaluationService.evaluateSession(
      req.params.sessionId as string,
      req.user.id,
      req.body,
      getAuthContext(req),
    );

    res.status(httpStatus.CREATED).json(successResponse(evaluation, { requestId: req.requestId }));
  });

  getEvaluation = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const evaluation = await this.evaluationService.getEvaluation(req.params.sessionId as string, req.user.id);

    res.status(httpStatus.OK).json(successResponse(evaluation, { requestId: req.requestId }));
  });
}

import { successResponse } from '../../common/api-response.js';
import { HttpError } from '../../common/http-error.js';
import { httpStatus } from '../../common/http-status.js';
import { asyncHandler } from '../../utils/async-handler.js';
import { AnswerEvaluationService } from '../services/answer-evaluation.service.js';

export class AnswerEvaluationController {
  constructor(private readonly answerEvaluationService = new AnswerEvaluationService()) {}

  evaluateAnswer = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const result = await this.answerEvaluationService.evaluateAnswer(req.user.id, req.user.role, req.body);

    res.status(httpStatus.OK).json(successResponse(result, { requestId: req.requestId }));
  });
}

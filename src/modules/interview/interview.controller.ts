import { successResponse } from '../../common/api-response.js';
import { HttpError } from '../../common/http-error.js';
import { httpStatus } from '../../common/http-status.js';
import { asyncHandler } from '../../utils/async-handler.js';
import { InterviewService } from './interview.service.js';

export class InterviewController {
  constructor(private readonly interviewService = new InterviewService()) {}

  listInterviews = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }
    const result = await this.interviewService.listInterviewHistory(req.user.id, req.user.role);
    res.status(httpStatus.OK).json(successResponse(result, { requestId: req.requestId }));
  });

  generateQuestions = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const result = await this.interviewService.generateQuestions(req.user.id, req.user.role, req.body);
    res.status(httpStatus.CREATED).json(successResponse(result, { requestId: req.requestId }));
  });

  submitAnswer = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const result = await this.interviewService.submitAnswer(
      req.user.id,
      req.user.role,
      req.params.interviewId as string,
      req.params.questionId as string,
      req.body,
    );
    res.status(httpStatus.OK).json(successResponse(result, { requestId: req.requestId }));
  });

  getInterview = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const result = await this.interviewService.getInterviewResult(
      req.user.id,
      req.user.role,
      req.params.interviewId as string,
    );
    res.status(httpStatus.OK).json(successResponse(result, { requestId: req.requestId }));
  });
}

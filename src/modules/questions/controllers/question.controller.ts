import type { Request } from 'express';
import { successResponse } from '../../../common/api-response.js';
import { HttpError } from '../../../common/http-error.js';
import { httpStatus } from '../../../common/http-status.js';
import { asyncHandler } from '../../../utils/async-handler.js';
import { QuestionService } from '../services/question.service.js';
import type { QuestionListQueryDto } from '../dto/question.dto.js';

const getAuthContext = (req: Request) => ({
  ipAddress: req.ip || req.socket.remoteAddress,
  userAgent: req.header('User-Agent'),
});

export class QuestionController {
  constructor(private readonly questionService = new QuestionService()) {}

  createQuestion = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const question = await this.questionService.createQuestion(req.user.id, req.body, getAuthContext(req));

    res.status(httpStatus.CREATED).json(successResponse(question, { requestId: req.requestId }));
  });

  listQuestions = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const result = await this.questionService.listQuestions(req.query as QuestionListQueryDto, req.user.role);

    res.status(httpStatus.OK).json(
      successResponse(result.items, {
        requestId: req.requestId,
        pagination: result.pagination,
      }),
    );
  });

  getQuestion = asyncHandler(async (req, res) => {
    const question = await this.questionService.getQuestion(req.params.id as string);

    res.status(httpStatus.OK).json(successResponse(question, { requestId: req.requestId }));
  });

  updateQuestion = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const question = await this.questionService.updateQuestion(req.params.id as string, req.user.id, req.body, getAuthContext(req));

    res.status(httpStatus.OK).json(successResponse(question, { requestId: req.requestId }));
  });

  deleteQuestion = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const question = await this.questionService.deleteQuestion(req.params.id as string, req.user.id, getAuthContext(req));

    res.status(httpStatus.OK).json(successResponse(question, { requestId: req.requestId }));
  });
}

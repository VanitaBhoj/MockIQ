import type { Request } from 'express';
import { successResponse } from '../../../common/api-response.js';
import { HttpError } from '../../../common/http-error.js';
import { httpStatus } from '../../../common/http-status.js';
import { asyncHandler } from '../../../utils/async-handler.js';
import { InterviewSessionRuntimeService } from '../services/interview-session-runtime.service.js';

const getAuthContext = (req: Request) => ({
  ipAddress: req.ip || req.socket.remoteAddress,
  userAgent: req.header('User-Agent'),
});

export class InterviewSessionRuntimeController {
  constructor(private readonly runtimeService = new InterviewSessionRuntimeService()) {}

  startSession = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const result = await this.runtimeService.startSession(req.params.sessionId as string, req.user.id, getAuthContext(req));
    res.status(httpStatus.OK).json(successResponse(result, { requestId: req.requestId }));
  });

  getCurrentQuestion = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const result = await this.runtimeService.getCurrentQuestion(req.params.sessionId as string, req.user.id);
    res.status(httpStatus.OK).json(successResponse(result, { requestId: req.requestId }));
  });

  moveToNextQuestion = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const result = await this.runtimeService.moveToNextQuestion(
      req.params.sessionId as string,
      req.user.id,
      getAuthContext(req),
    );
    res.status(httpStatus.OK).json(successResponse(result, { requestId: req.requestId }));
  });

  completeSession = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const result = await this.runtimeService.completeSession(req.params.sessionId as string, req.user.id, getAuthContext(req));
    res.status(httpStatus.OK).json(successResponse(result, { requestId: req.requestId }));
  });

  getProgress = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const result = await this.runtimeService.getProgress(req.params.sessionId as string, req.user.id);
    res.status(httpStatus.OK).json(successResponse(result, { requestId: req.requestId }));
  });
}

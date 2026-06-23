import type { Request } from 'express';
import { successResponse } from '../../../common/api-response.js';
import { HttpError } from '../../../common/http-error.js';
import { httpStatus } from '../../../common/http-status.js';
import { asyncHandler } from '../../../utils/async-handler.js';
import { ResponseCaptureService } from '../services/response-capture.service.js';

const getAuthContext = (req: Request) => ({
  ipAddress: req.ip || req.socket.remoteAddress,
  userAgent: req.header('User-Agent'),
});

export class ResponseCaptureController {
  constructor(private readonly responseService = new ResponseCaptureService()) {}

  createResponse = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const response = await this.responseService.createResponse(
      req.params.sessionId as string,
      req.user.id,
      req.body,
      getAuthContext(req),
    );

    res.status(httpStatus.CREATED).json(successResponse(response, { requestId: req.requestId }));
  });

  updateResponse = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const response = await this.responseService.updateResponse(
      req.params.sessionId as string,
      req.params.responseId as string,
      req.user.id,
      req.body,
      getAuthContext(req),
    );

    res.status(httpStatus.OK).json(successResponse(response, { requestId: req.requestId }));
  });

  listResponses = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const responses = await this.responseService.listResponses(req.params.sessionId as string, req.user.id);

    res.status(httpStatus.OK).json(successResponse(responses, { requestId: req.requestId }));
  });
}

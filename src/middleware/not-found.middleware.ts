import type { RequestHandler } from 'express';
import { errorResponse } from '../common/api-response.js';
import { httpStatus } from '../common/http-status.js';

export const notFoundMiddleware: RequestHandler = (req, res) => {
  res.status(httpStatus.NOT_FOUND).json(
    errorResponse('ROUTE_NOT_FOUND', `Route ${req.method} ${req.originalUrl} was not found`, {
      requestId: req.requestId,
    }),
  );
};

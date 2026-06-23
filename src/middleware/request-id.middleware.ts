import type { NextFunction, Request, Response } from 'express';
import { createRequestId } from '../utils/request-id.js';

export const requestIdMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const incomingRequestId = req.header('X-Request-Id');
  const requestId = incomingRequestId?.trim() || createRequestId();

  req.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);
  next();
};

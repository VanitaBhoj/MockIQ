import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { logger } from '../config/logger.js';
import { env } from '../config/env.js';
import { errorResponse } from '../common/api-response.js';
import { HttpError } from '../common/http-error.js';
import { httpStatus } from '../common/http-status.js';
import { mapDatabaseError } from '../database/errors.js';

export const errorMiddleware: ErrorRequestHandler = (error, req, res, _next) => {
  const meta = { requestId: req.requestId };
  const databaseError = mapDatabaseError(error);

  if (databaseError) {
    res.status(databaseError.statusCode).json(
      errorResponse(databaseError.code, databaseError.message, {
        ...meta,
        ...(env.NODE_ENV === 'development' && databaseError.details
          ? { details: databaseError.details }
          : {}),
      }),
    );
    return;
  }

  if (error instanceof ZodError) {
    res.status(httpStatus.UNPROCESSABLE_ENTITY).json(
      errorResponse('VALIDATION_ERROR', 'Request validation failed', {
        ...meta,
        issues: error.issues,
      }),
    );
    return;
  }

  if (error instanceof HttpError) {
    res.status(error.statusCode).json(
      errorResponse(error.code, error.message, {
        ...meta,
        ...(env.NODE_ENV === 'development' && error.details ? { details: error.details } : {}),
      }),
    );
    return;
  }

  logger.error({ err: error, requestId: req.requestId }, 'Unhandled application error');

  res.status(httpStatus.INTERNAL_SERVER_ERROR).json(
    errorResponse('INTERNAL_SERVER_ERROR', 'An unexpected error occurred', meta),
  );
};

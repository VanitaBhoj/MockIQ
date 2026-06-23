import type { Request } from 'express';
import { pinoHttp } from 'pino-http';
import { logger } from '../config/logger.js';

export const httpLogger = pinoHttp({
  logger,
  genReqId: (req: Request) => req.requestId,
  customProps: (req: Request) => ({
    requestId: req.requestId,
  }),
});

import cors from 'cors';
import express from 'express';
import { corsOptions } from './config/cors.js';
import { env } from './config/env.js';
import { errorMiddleware } from './middleware/error.middleware.js';
import { httpLogger } from './middleware/logger.middleware.js';
import { notFoundMiddleware } from './middleware/not-found.middleware.js';
import { requestIdMiddleware } from './middleware/request-id.middleware.js';
import { securityMiddleware } from './middleware/security.middleware.js';
import { router } from './routes/index.js';
import { resumeRouter } from './modules/resume/routes/resume.routes.js';
import { interviewRouter } from './modules/interview/interview.routes.js';

export const createApp = (): express.Express => {
  const app = express();

  app.disable('x-powered-by');

  app.use(requestIdMiddleware);
  app.use(httpLogger);
  app.use(securityMiddleware);
  app.use(cors(corsOptions));
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  app.use(env.API_PREFIX, router);
  // Compatibility endpoint requested by the adaptive interview client.
  app.use('/api/resume', resumeRouter);
  app.use('/api/interviews', interviewRouter);

  app.use(notFoundMiddleware);
  app.use(errorMiddleware);

  return app;
};

import { Router } from 'express';
import { authenticate } from '../../../auth/middleware/authentication.middleware.js';
import { authorizeRoles } from '../../../auth/middleware/authorization.middleware.js';
import { UserRole } from '../../../generated/prisma/client.js';
import { validateRequest } from '../../../middleware/validate-request.middleware.js';
import { AnalyticsController } from '../controllers/analytics.controller.js';
import { analyticsDateRangeQuerySchema } from '../validators/analytics.validators.js';

const analyticsRouter = Router();
const analyticsController = new AnalyticsController();

analyticsRouter.get(
  '/score-trend',
  authenticate,
  authorizeRoles(UserRole.CANDIDATE),
  validateRequest({ query: analyticsDateRangeQuerySchema }),
  analyticsController.getScoreTrend,
);

analyticsRouter.get(
  '/interview-trend',
  authenticate,
  authorizeRoles(UserRole.CANDIDATE),
  validateRequest({ query: analyticsDateRangeQuerySchema }),
  analyticsController.getInterviewTrend,
);

analyticsRouter.get(
  '/category-performance',
  authenticate,
  authorizeRoles(UserRole.CANDIDATE),
  validateRequest({ query: analyticsDateRangeQuerySchema }),
  analyticsController.getCategoryPerformance,
);

analyticsRouter.get(
  '/practice-progress',
  authenticate,
  authorizeRoles(UserRole.CANDIDATE),
  validateRequest({ query: analyticsDateRangeQuerySchema }),
  analyticsController.getPracticeProgress,
);

export { analyticsRouter };

import { Router } from 'express';
import { authenticate } from '../../../auth/middleware/authentication.middleware.js';
import { authorizeRoles } from '../../../auth/middleware/authorization.middleware.js';
import { UserRole } from '../../../generated/prisma/client.js';
import { validateRequest } from '../../../middleware/validate-request.middleware.js';
import { CandidateDashboardController } from '../controllers/candidate-dashboard.controller.js';
import { OperationalDashboardController } from '../controllers/operational-dashboard.controller.js';
import { candidateDashboardQuerySchema } from '../validators/candidate-dashboard.validators.js';
import { operationalDashboardQuerySchema } from '../validators/operational-dashboard.validators.js';

const dashboardRouter = Router();
const candidateDashboardController = new CandidateDashboardController();
const operationalDashboardController = new OperationalDashboardController();

dashboardRouter.get(
  '/candidate',
  authenticate,
  authorizeRoles(UserRole.CANDIDATE),
  validateRequest({ query: candidateDashboardQuerySchema }),
  candidateDashboardController.getDashboard,
);

dashboardRouter.get(
  '/coach',
  authenticate,
  authorizeRoles(UserRole.COACH),
  validateRequest({ query: operationalDashboardQuerySchema }),
  operationalDashboardController.getCoachDashboard,
);

dashboardRouter.get(
  '/admin',
  authenticate,
  authorizeRoles(UserRole.CONTENT_ADMIN),
  operationalDashboardController.getAdminDashboard,
);

export { dashboardRouter };

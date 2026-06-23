import { Router } from 'express';
import { authenticate } from '../../../auth/middleware/authentication.middleware.js';
import { authorizeRoles } from '../../../auth/middleware/authorization.middleware.js';
import { UserRole } from '../../../generated/prisma/client.js';
import { validateRequest } from '../../../middleware/validate-request.middleware.js';
import { PracticePlanController } from '../controllers/practice-plan.controller.js';
import { practiceTaskIdParamsSchema, updatePracticeTaskSchema } from '../validators/practice-plan.validators.js';

const practicePlanRouter = Router();
const practicePlanController = new PracticePlanController();

practicePlanRouter.get(
  '/',
  authenticate,
  authorizeRoles(UserRole.CANDIDATE),
  practicePlanController.getPracticePlan,
);

practicePlanRouter.patch(
  '/:taskId',
  authenticate,
  authorizeRoles(UserRole.CANDIDATE),
  validateRequest({ params: practiceTaskIdParamsSchema, body: updatePracticeTaskSchema }),
  practicePlanController.updateTask,
);

export { practicePlanRouter };

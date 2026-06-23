import { Router } from 'express';
import { authenticate } from '../../../auth/middleware/authentication.middleware.js';
import { authorizeRoles } from '../../../auth/middleware/authorization.middleware.js';
import { UserRole } from '../../../generated/prisma/client.js';
import { validateRequest } from '../../../middleware/validate-request.middleware.js';
import { InterviewTemplateController } from '../controllers/interview-template.controller.js';
import {
  createInterviewTemplateSchema,
  interviewTemplateIdParamsSchema,
  listInterviewTemplatesQuerySchema,
  updateInterviewTemplateSchema,
} from '../validators/interview-template.validators.js';

const interviewTemplateRouter = Router();
const interviewTemplateController = new InterviewTemplateController();

interviewTemplateRouter.use(authenticate);

interviewTemplateRouter.post(
  '/',
  authorizeRoles(UserRole.CONTENT_ADMIN),
  validateRequest({ body: createInterviewTemplateSchema }),
  interviewTemplateController.createTemplate,
);

interviewTemplateRouter.get(
  '/',
  authorizeRoles(UserRole.CONTENT_ADMIN, UserRole.COACH, UserRole.PLACEMENT_OFFICER, UserRole.CANDIDATE),
  validateRequest({ query: listInterviewTemplatesQuerySchema }),
  interviewTemplateController.listTemplates,
);

interviewTemplateRouter.get(
  '/:id',
  authorizeRoles(UserRole.CONTENT_ADMIN, UserRole.COACH, UserRole.PLACEMENT_OFFICER, UserRole.CANDIDATE),
  validateRequest({ params: interviewTemplateIdParamsSchema }),
  interviewTemplateController.getTemplate,
);

interviewTemplateRouter.patch(
  '/:id',
  authorizeRoles(UserRole.CONTENT_ADMIN),
  validateRequest({ params: interviewTemplateIdParamsSchema, body: updateInterviewTemplateSchema }),
  interviewTemplateController.updateTemplate,
);

interviewTemplateRouter.delete(
  '/:id',
  authorizeRoles(UserRole.CONTENT_ADMIN),
  validateRequest({ params: interviewTemplateIdParamsSchema }),
  interviewTemplateController.deleteTemplate,
);

export { interviewTemplateRouter };

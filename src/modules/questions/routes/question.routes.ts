import { Router } from 'express';
import { authenticate } from '../../../auth/middleware/authentication.middleware.js';
import { authorizeRoles } from '../../../auth/middleware/authorization.middleware.js';
import { validateRequest } from '../../../middleware/validate-request.middleware.js';
import { UserRole } from '../../../generated/prisma/client.js';
import { QuestionController } from '../controllers/question.controller.js';
import {
  createQuestionSchema,
  listQuestionsQuerySchema,
  questionIdParamsSchema,
  updateQuestionSchema,
} from '../validators/question.validators.js';

const questionRouter = Router();
const questionController = new QuestionController();

questionRouter.use(authenticate);

questionRouter.post(
  '/',
  authorizeRoles(UserRole.CONTENT_ADMIN),
  validateRequest({ body: createQuestionSchema }),
  questionController.createQuestion,
);

questionRouter.get(
  '/',
  authorizeRoles(UserRole.CONTENT_ADMIN, UserRole.COACH, UserRole.PLACEMENT_OFFICER),
  validateRequest({ query: listQuestionsQuerySchema }),
  questionController.listQuestions,
);

questionRouter.get(
  '/:id',
  authorizeRoles(UserRole.CONTENT_ADMIN, UserRole.COACH, UserRole.PLACEMENT_OFFICER),
  validateRequest({ params: questionIdParamsSchema }),
  questionController.getQuestion,
);

questionRouter.patch(
  '/:id',
  authorizeRoles(UserRole.CONTENT_ADMIN),
  validateRequest({ params: questionIdParamsSchema, body: updateQuestionSchema }),
  questionController.updateQuestion,
);

questionRouter.delete(
  '/:id',
  authorizeRoles(UserRole.CONTENT_ADMIN),
  validateRequest({ params: questionIdParamsSchema }),
  questionController.deleteQuestion,
);

export { questionRouter };

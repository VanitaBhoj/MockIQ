import { Router } from 'express';
import { authenticate } from '../../auth/middleware/authentication.middleware.js';
import { authorizeRoles } from '../../auth/middleware/authorization.middleware.js';
import { UserRole } from '../../generated/prisma/client.js';
import { validateRequest } from '../../middleware/validate-request.middleware.js';
import { AdaptiveQuestionController } from '../controllers/adaptive-question.controller.js';
import { AIPracticePlanController } from '../controllers/ai-practice-plan.controller.js';
import { AnswerEvaluationController } from '../controllers/answer-evaluation.controller.js';
import { CommunicationFeedbackController } from '../controllers/communication-feedback.controller.js';
import { adaptiveQuestionRequestSchema } from '../validators/adaptive-question.validators.js';
import { aiPracticePlanParamsSchema, generateAIPracticePlanRequestSchema } from '../validators/ai-practice-plan.validators.js';
import { evaluateAnswerRequestSchema } from '../validators/answer-evaluation.validators.js';
import { communicationFeedbackRequestSchema } from '../validators/communication-feedback.validators.js';

const aiRouter = Router();
const adaptiveQuestionController = new AdaptiveQuestionController();
const aiPracticePlanController = new AIPracticePlanController();
const answerEvaluationController = new AnswerEvaluationController();
const communicationFeedbackController = new CommunicationFeedbackController();

aiRouter.post(
  '/generate-questions',
  authenticate,
  authorizeRoles(UserRole.CANDIDATE),
  validateRequest({ body: adaptiveQuestionRequestSchema }),
  adaptiveQuestionController.generateQuestions,
);

aiRouter.post(
  '/evaluate-answer',
  authenticate,
  authorizeRoles(UserRole.CANDIDATE),
  validateRequest({ body: evaluateAnswerRequestSchema }),
  answerEvaluationController.evaluateAnswer,
);

aiRouter.post(
  '/communication-feedback',
  authenticate,
  validateRequest({ body: communicationFeedbackRequestSchema }),
  communicationFeedbackController.analyzeCommunication,
);

aiRouter.post(
  '/practice-plan/:sessionId',
  authenticate,
  authorizeRoles(UserRole.CANDIDATE),
  validateRequest({ params: aiPracticePlanParamsSchema, body: generateAIPracticePlanRequestSchema }),
  aiPracticePlanController.generatePracticePlan,
);

export { aiRouter };

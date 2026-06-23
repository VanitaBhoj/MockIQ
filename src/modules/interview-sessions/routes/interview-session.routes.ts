import { Router } from 'express';
import { authenticate } from '../../../auth/middleware/authentication.middleware.js';
import { authorizeRoles } from '../../../auth/middleware/authorization.middleware.js';
import { UserRole } from '../../../generated/prisma/client.js';
import { validateRequest } from '../../../middleware/validate-request.middleware.js';
import { InterviewSessionSetupController } from '../controllers/interview-session-setup.controller.js';
import { InterviewSessionRuntimeController } from '../controllers/interview-session-runtime.controller.js';
import { ResponseCaptureController } from '../controllers/response-capture.controller.js';
import { EvaluationController } from '../controllers/evaluation.controller.js';
import { evaluateSessionSchema } from '../validators/evaluation.validators.js';
import { FeedbackReportController } from '../controllers/feedback-report.controller.js';
import { feedbackReportBodySchema } from '../validators/feedback-report.validators.js';
import { PracticePlanController } from '../../practice-plan/controllers/practice-plan.controller.js';
import { interviewSessionIdParamsSchema } from '../validators/interview-session-runtime.validators.js';
import {
  createResponseSchema,
  responseDetailParamsSchema,
  responseParamsSchema,
  updateResponseSchema,
} from '../validators/response-capture.validators.js';
import { setupInterviewSessionSchema } from '../validators/interview-session-setup.validators.js';

const interviewSessionRouter = Router();
const setupController = new InterviewSessionSetupController();
const runtimeController = new InterviewSessionRuntimeController();
const responseController = new ResponseCaptureController();
const evaluationController = new EvaluationController();
const feedbackReportController = new FeedbackReportController();
const practicePlanController = new PracticePlanController();

interviewSessionRouter.post(
  '/setup',
  authenticate,
  authorizeRoles(UserRole.CANDIDATE),
  validateRequest({ body: setupInterviewSessionSchema }),
  setupController.setupSession,
);

interviewSessionRouter.post(
  '/:sessionId/start',
  authenticate,
  authorizeRoles(UserRole.CANDIDATE),
  validateRequest({ params: interviewSessionIdParamsSchema }),
  runtimeController.startSession,
);

interviewSessionRouter.get(
  '/:sessionId/current-question',
  authenticate,
  authorizeRoles(UserRole.CANDIDATE),
  validateRequest({ params: interviewSessionIdParamsSchema }),
  runtimeController.getCurrentQuestion,
);

interviewSessionRouter.post(
  '/:sessionId/next',
  authenticate,
  authorizeRoles(UserRole.CANDIDATE),
  validateRequest({ params: interviewSessionIdParamsSchema }),
  runtimeController.moveToNextQuestion,
);

interviewSessionRouter.post(
  '/:sessionId/complete',
  authenticate,
  authorizeRoles(UserRole.CANDIDATE),
  validateRequest({ params: interviewSessionIdParamsSchema }),
  runtimeController.completeSession,
);

interviewSessionRouter.get(
  '/:sessionId/progress',
  authenticate,
  authorizeRoles(UserRole.CANDIDATE),
  validateRequest({ params: interviewSessionIdParamsSchema }),
  runtimeController.getProgress,
);

interviewSessionRouter.post(
  '/:sessionId/responses',
  authenticate,
  authorizeRoles(UserRole.CANDIDATE),
  validateRequest({ params: responseParamsSchema, body: createResponseSchema }),
  responseController.createResponse,
);

interviewSessionRouter.patch(
  '/:sessionId/responses/:responseId',
  authenticate,
  authorizeRoles(UserRole.CANDIDATE),
  validateRequest({ params: responseDetailParamsSchema, body: updateResponseSchema }),
  responseController.updateResponse,
);

interviewSessionRouter.get(
  '/:sessionId/responses',
  authenticate,
  authorizeRoles(UserRole.CANDIDATE),
  validateRequest({ params: responseParamsSchema }),
  responseController.listResponses,
);

interviewSessionRouter.post(
  '/:sessionId/evaluate',
  authenticate,
  authorizeRoles(UserRole.CANDIDATE),
  validateRequest({ params: interviewSessionIdParamsSchema, body: evaluateSessionSchema }),
  evaluationController.evaluateSession,
);

interviewSessionRouter.get(
  '/:sessionId/evaluation',
  authenticate,
  authorizeRoles(UserRole.CANDIDATE),
  validateRequest({ params: interviewSessionIdParamsSchema }),
  evaluationController.getEvaluation,
);

interviewSessionRouter.post(
  '/:sessionId/feedback-report',
  authenticate,
  authorizeRoles(UserRole.CANDIDATE, UserRole.PLACEMENT_OFFICER),
  validateRequest({ params: interviewSessionIdParamsSchema, body: feedbackReportBodySchema }),
  feedbackReportController.generateReport,
);

interviewSessionRouter.get(
  '/:sessionId/feedback-report',
  authenticate,
  authorizeRoles(UserRole.CANDIDATE, UserRole.COACH, UserRole.PLACEMENT_OFFICER),
  validateRequest({ params: interviewSessionIdParamsSchema }),
  feedbackReportController.getReport,
);

interviewSessionRouter.post(
  '/:sessionId/practice-plan',
  authenticate,
  authorizeRoles(UserRole.CANDIDATE),
  validateRequest({ params: interviewSessionIdParamsSchema }),
  practicePlanController.generatePracticePlan,
);

export { interviewSessionRouter };

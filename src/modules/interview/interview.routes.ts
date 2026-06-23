import { Router } from 'express';
import { authenticate } from '../../auth/middleware/authentication.middleware.js';
import { InterviewController } from './interview.controller.js';
import {
  validateGenerateInterviewQuestions,
  validateInterviewParams,
  validateSubmitAnswer,
  validateSubmitAnswerParams,
} from './interview.validation.js';

const interviewRouter = Router();
const interviewController = new InterviewController();

interviewRouter.post(
  '/generate-questions',
  authenticate,
  validateGenerateInterviewQuestions,
  interviewController.generateQuestions,
);

interviewRouter.get('/', authenticate, interviewController.listInterviews);

interviewRouter.post(
  '/:interviewId/questions/:questionId/submit-answer',
  authenticate,
  validateSubmitAnswerParams,
  validateSubmitAnswer,
  interviewController.submitAnswer,
);

interviewRouter.get(
  '/:interviewId',
  authenticate,
  validateInterviewParams,
  interviewController.getInterview,
);

export { interviewRouter };

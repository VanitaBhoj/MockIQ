import { Router } from 'express';
import { authenticate } from '../../../auth/middleware/authentication.middleware.js';
import { authorizeRoles } from '../../../auth/middleware/authorization.middleware.js';
import { UserRole } from '../../../generated/prisma/client.js';
import { validateRequest } from '../../../middleware/validate-request.middleware.js';
import { ResumeController } from '../controllers/resume.controller.js';
import { resumeUploadMiddleware } from '../middleware/resume-upload.middleware.js';
import { resumeAnalysisQuerySchema, resumeAnalyzeBodySchema } from '../validators/resume.validators.js';

const resumeRouter = Router();
const resumeController = new ResumeController();

resumeRouter.post(
  '/upload',
  authenticate,
  authorizeRoles(UserRole.CANDIDATE),
  resumeUploadMiddleware,
  resumeController.uploadResume,
);

resumeRouter.post(
  '/analyze',
  authenticate,
  authorizeRoles(UserRole.CANDIDATE),
  validateRequest({ body: resumeAnalyzeBodySchema }),
  resumeController.analyzeResumeText,
);

resumeRouter.get(
  '/analysis',
  authenticate,
  authorizeRoles(UserRole.CANDIDATE),
  validateRequest({ query: resumeAnalysisQuerySchema }),
  resumeController.getAnalysis,
);

export { resumeRouter };

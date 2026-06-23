import { Router } from 'express';
import { aiRouter } from '../ai/routes/ai.routes.js';
import { analyticsRouter } from '../modules/analytics/routes/analytics.routes.js';
import { authRouter } from '../auth/routes/auth.routes.js';
import { dashboardRouter } from '../modules/dashboard/routes/dashboard.routes.js';
import { healthRouter } from '../modules/health/health.routes.js';
import { interviewSessionRouter } from '../modules/interview-sessions/routes/interview-session.routes.js';
import { interviewTemplateRouter } from '../modules/interview-templates/routes/interview-template.routes.js';
import { notificationRouter } from '../modules/notifications/routes/notification.routes.js';
import { practicePlanRouter } from '../modules/practice-plan/routes/practice-plan.routes.js';
import { profileRouter } from '../modules/profile/routes/profile.routes.js';
import { questionRouter } from '../modules/questions/routes/question.routes.js';
import { resumeRouter } from '../modules/resume/routes/resume.routes.js';
import { interviewRouter } from '../modules/interview/interview.routes.js';
import {
  adminPlacementContentRouter,
  placementContentRouter,
} from '../modules/placement-content/routes/placement-content.routes.js';

const router = Router();

router.use('/ai', aiRouter);
router.use('/analytics', analyticsRouter);
router.use('/auth', authRouter);
router.use('/admin/content', adminPlacementContentRouter);
router.use('/content', placementContentRouter);
router.use('/dashboard', dashboardRouter);
router.use('/health', healthRouter);
router.use('/interview-session', interviewSessionRouter);
router.use('/interview-sessions', interviewSessionRouter);
router.use('/interview-templates', interviewTemplateRouter);
router.use('/notifications', notificationRouter);
router.use('/practice-plan', practicePlanRouter);
router.use('/profile', profileRouter);
router.use('/questions', questionRouter);
router.use('/resume', resumeRouter);
router.use('/interviews', interviewRouter);

export { router };

import { Router } from 'express';
import { authenticate } from '../../../auth/middleware/authentication.middleware.js';
import { validateRequest } from '../../../middleware/validate-request.middleware.js';
import { NotificationController } from '../controllers/notification.controller.js';
import { notificationIdParamsSchema, notificationListQuerySchema } from '../validators/notification.validators.js';

const notificationRouter = Router();
const notificationController = new NotificationController();

notificationRouter.get(
  '/',
  authenticate,
  validateRequest({ query: notificationListQuerySchema }),
  notificationController.listNotifications,
);

notificationRouter.patch(
  '/read-all',
  authenticate,
  notificationController.markAllAsRead,
);

notificationRouter.patch(
  '/:notificationId/read',
  authenticate,
  validateRequest({ params: notificationIdParamsSchema }),
  notificationController.markAsRead,
);

export { notificationRouter };

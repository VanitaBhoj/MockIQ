import type { Request } from 'express';
import { successResponse } from '../../../common/api-response.js';
import { HttpError } from '../../../common/http-error.js';
import { httpStatus } from '../../../common/http-status.js';
import { asyncHandler } from '../../../utils/async-handler.js';
import { NotificationService } from '../services/notification.service.js';

const getAuthContext = (req: Request) => ({
  ipAddress: req.ip || req.socket.remoteAddress,
  userAgent: req.header('User-Agent'),
});

export class NotificationController {
  constructor(private readonly notificationService = new NotificationService()) {}

  listNotifications = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const notifications = await this.notificationService.listNotifications(req.user.id, req.query);

    res.status(httpStatus.OK).json(successResponse(notifications, { requestId: req.requestId }));
  });

  markAsRead = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const notification = await this.notificationService.markAsRead(
      req.params.notificationId as string,
      req.user.id,
      getAuthContext(req),
    );

    res.status(httpStatus.OK).json(successResponse(notification, { requestId: req.requestId }));
  });

  markAllAsRead = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(httpStatus.UNAUTHORIZED, 'AUTH_REQUIRED', 'Authentication is required.');
    }

    const result = await this.notificationService.markAllAsRead(req.user.id, getAuthContext(req));

    res.status(httpStatus.OK).json(successResponse(result, { requestId: req.requestId }));
  });
}

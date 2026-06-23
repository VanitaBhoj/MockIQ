import { AuditAction, NotificationStatus } from '../../../generated/prisma/client.js';
import { AuditRepository } from '../../../auth/repositories/audit.repository.js';
import type { AuthContext } from '../../../auth/types/auth.types.js';
import { createPaginatedResult, getPaginationParams } from '../../../database/pagination.js';
import { HttpError } from '../../../common/http-error.js';
import { httpStatus } from '../../../common/http-status.js';
import type { CreateNotificationInput, NotificationDto, NotificationListDto } from '../dto/notification.dto.js';
import { NotificationRepository, type NotificationRecord } from '../repositories/notification.repository.js';

type ListNotificationsInput = {
  status?: NotificationStatus;
  page?: number;
  limit?: number;
};

const toNotificationDto = (notification: NotificationRecord): NotificationDto => ({
  id: notification.id,
  userId: notification.userId,
  title: notification.title,
  message: notification.message,
  type: notification.type,
  status: notification.status,
  relatedEntityType: notification.relatedEntityType,
  relatedEntityId: notification.relatedEntityId,
  readAt: notification.readAt?.toISOString() ?? null,
  createdAt: notification.createdAt.toISOString(),
});

export class NotificationService {
  constructor(
    private readonly notificationRepository = new NotificationRepository(),
    private readonly auditRepository = new AuditRepository(),
  ) {}

  async createNotification(input: CreateNotificationInput): Promise<NotificationDto> {
    const notification = await this.notificationRepository.create(input);
    return toNotificationDto(notification);
  }

  async listNotifications(userId: string, input: ListNotificationsInput): Promise<NotificationListDto> {
    const pagination = getPaginationParams(input);
    const { notifications, total } = await this.notificationRepository.listByUser({
      userId,
      skip: pagination.skip,
      take: pagination.take,
      ...(input.status ? { status: input.status } : {}),
    });
    const result = createPaginatedResult(notifications.map(toNotificationDto), total, pagination);

    return {
      notifications: result.items,
      pagination: result.pagination,
    };
  }

  async markAsRead(notificationId: string, userId: string, context: AuthContext): Promise<NotificationDto> {
    const notification = await this.notificationRepository.markAsRead(notificationId, userId);

    if (!notification) {
      throw new HttpError(httpStatus.NOT_FOUND, 'NOTIFICATION_NOT_FOUND', 'Notification was not found.');
    }

    await this.auditRepository.create({
      actorId: userId,
      action: AuditAction.UPDATE,
      entityType: 'Notification',
      entityId: notification.id,
      description: 'Notification marked as read',
      metadata: {
        type: notification.type,
        relatedEntityType: notification.relatedEntityType,
        relatedEntityId: notification.relatedEntityId,
      },
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });

    return toNotificationDto(notification);
  }

  async markAllAsRead(userId: string, context: AuthContext): Promise<{ updatedCount: number }> {
    const result = await this.notificationRepository.markAllAsRead(userId);

    await this.auditRepository.create({
      actorId: userId,
      action: AuditAction.UPDATE,
      entityType: 'Notification',
      description: 'All unread notifications marked as read',
      metadata: { updatedCount: result.count },
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });

    return { updatedCount: result.count };
  }

  async notifySessionCompleted(input: { userId: string; sessionId: string }): Promise<void> {
    await this.createNotification({
      userId: input.userId,
      title: 'Interview session completed',
      message: 'Your interview session has been completed. You can now generate an evaluation.',
      type: 'SESSION_COMPLETED',
      relatedEntityType: 'InterviewSession',
      relatedEntityId: input.sessionId,
    });
  }

  async notifyEvaluationCompleted(input: { userId: string; sessionId: string; evaluationId: string }): Promise<void> {
    await this.createNotification({
      userId: input.userId,
      title: 'Evaluation generated',
      message: 'Your rule-based interview evaluation is ready to review.',
      type: 'EVALUATION_COMPLETED',
      relatedEntityType: 'Evaluation',
      relatedEntityId: input.evaluationId,
    });
  }

  async notifyFeedbackReportGenerated(input: { userId: string; sessionId: string; reportId: string }): Promise<void> {
    await this.createNotification({
      userId: input.userId,
      title: 'Feedback report available',
      message: 'Your feedback report has been generated from the stored evaluation.',
      type: 'FEEDBACK_REPORT_AVAILABLE',
      relatedEntityType: 'FeedbackReport',
      relatedEntityId: input.reportId,
    });
  }

  async notifyPracticePlanGenerated(input: { userId: string; sessionId: string; taskCount: number }): Promise<void> {
    await this.createNotification({
      userId: input.userId,
      title: 'Practice plan generated',
      message: `Your practice plan is ready with ${input.taskCount} task${input.taskCount === 1 ? '' : 's'}.`,
      type: 'PRACTICE_PLAN_GENERATED',
      relatedEntityType: 'InterviewSession',
      relatedEntityId: input.sessionId,
    });
  }

  async notifyPracticeTaskCompleted(input: { userId: string; taskId: string; title: string }): Promise<void> {
    await this.createNotification({
      userId: input.userId,
      title: 'Practice task completed',
      message: `Completed: ${input.title}`,
      type: 'PRACTICE_TASK_COMPLETED',
      relatedEntityType: 'PracticeTask',
      relatedEntityId: input.taskId,
    });
  }
}

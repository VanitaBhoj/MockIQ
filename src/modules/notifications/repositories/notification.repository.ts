import { prisma } from '../../../database/prisma.js';
import type { NotificationStatus, Prisma } from '../../../generated/prisma/client.js';
import type { CreateNotificationInput } from '../dto/notification.dto.js';

const notificationSelect = {
  id: true,
  userId: true,
  title: true,
  message: true,
  type: true,
  status: true,
  relatedEntityType: true,
  relatedEntityId: true,
  readAt: true,
  createdAt: true,
} satisfies Prisma.NotificationSelect;

export type NotificationRecord = Prisma.NotificationGetPayload<{
  select: typeof notificationSelect;
}>;

export class NotificationRepository {
  async create(data: CreateNotificationInput): Promise<NotificationRecord> {
    return prisma.notification.create({
      data: {
        userId: data.userId,
        title: data.title,
        message: data.message,
        type: data.type,
        ...(data.relatedEntityType ? { relatedEntityType: data.relatedEntityType } : {}),
        ...(data.relatedEntityId ? { relatedEntityId: data.relatedEntityId } : {}),
      },
      select: notificationSelect,
    });
  }

  async listByUser(input: {
    userId: string;
    status?: NotificationStatus;
    skip: number;
    take: number;
  }): Promise<{ notifications: NotificationRecord[]; total: number }> {
    const where = {
      userId: input.userId,
      ...(input.status ? { status: input.status } : {}),
    } satisfies Prisma.NotificationWhereInput;

    const [notifications, total] = await prisma.$transaction([
      prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: input.skip,
        take: input.take,
        select: notificationSelect,
      }),
      prisma.notification.count({ where }),
    ]);

    return { notifications, total };
  }

  async findOwned(notificationId: string, userId: string): Promise<NotificationRecord | null> {
    return prisma.notification.findFirst({
      where: {
        id: notificationId,
        userId,
      },
      select: notificationSelect,
    });
  }

  async markAsRead(notificationId: string, userId: string): Promise<NotificationRecord | null> {
    const notification = await this.findOwned(notificationId, userId);

    if (!notification) {
      return null;
    }

    if (notification.status === 'READ') {
      return notification;
    }

    return prisma.notification.update({
      where: { id: notification.id },
      data: {
        status: 'READ',
        readAt: new Date(),
      },
      select: notificationSelect,
    });
  }

  async markAllAsRead(userId: string): Promise<{ count: number }> {
    return prisma.notification.updateMany({
      where: {
        userId,
        status: 'UNREAD',
      },
      data: {
        status: 'READ',
        readAt: new Date(),
      },
    });
  }
}

import type { NotificationStatus } from '../../../generated/prisma/client.js';
import type { PaginationMeta } from '../../../database/pagination.js';

export type NotificationDto = {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  status: NotificationStatus;
  relatedEntityType: string | null;
  relatedEntityId: string | null;
  readAt: string | null;
  createdAt: string;
};

export type NotificationListDto = {
  notifications: NotificationDto[];
  pagination: PaginationMeta;
};

export type CreateNotificationInput = {
  userId: string;
  title: string;
  message: string;
  type: string;
  relatedEntityType?: string;
  relatedEntityId?: string;
};

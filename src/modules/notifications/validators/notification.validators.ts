import { z } from 'zod';
import { NotificationStatus } from '../../../generated/prisma/client.js';

export const notificationIdParamsSchema = z.object({
  notificationId: z.uuid(),
});

export const notificationListQuerySchema = z.object({
  status: z.enum([NotificationStatus.UNREAD, NotificationStatus.READ]).optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
});

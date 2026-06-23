import { z } from 'zod';
import { PracticeTaskStatus } from '../../../generated/prisma/client.js';

export const practiceTaskIdParamsSchema = z.object({
  taskId: z.uuid(),
});

export const updatePracticeTaskSchema = z
  .object({
    status: z.enum([PracticeTaskStatus.PENDING, PracticeTaskStatus.IN_PROGRESS, PracticeTaskStatus.COMPLETED]).optional(),
    dueDate: z.iso.datetime({ offset: true }).nullable().optional(),
  })
  .refine((value) => value.status !== undefined || value.dueDate !== undefined, {
    message: 'At least one field must be provided.',
  });

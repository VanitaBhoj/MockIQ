import { z } from 'zod';

export const aiCorrelationIdSchema = z.object({
  correlationId: z.uuid().optional(),
});

export const aiFeatureNameSchema = z
  .string()
  .min(3)
  .max(100)
  .regex(/^[A-Z0-9_]+$/);

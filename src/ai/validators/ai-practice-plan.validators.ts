import { z } from 'zod';

export const aiPracticePlanParamsSchema = z
  .object({
    sessionId: z.uuid(),
  })
  .strict();

export const generateAIPracticePlanRequestSchema = z
  .object({
    regenerate: z.boolean().optional(),
  })
  .strict();

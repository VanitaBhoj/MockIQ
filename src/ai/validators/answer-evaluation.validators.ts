import { z } from 'zod';

export const evaluateAnswerRequestSchema = z
  .object({
    responseId: z.uuid(),
    reEvaluate: z.boolean().optional(),
  })
  .strict();

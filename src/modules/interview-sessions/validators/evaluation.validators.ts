import { z } from 'zod';

export const evaluateSessionSchema = z
  .object({
    reEvaluate: z.boolean().optional().default(false),
  })
  .strict()
  .default({ reEvaluate: false });

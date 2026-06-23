import { z } from 'zod';

export const interviewSessionIdParamsSchema = z.object({
  sessionId: z.uuid(),
});

import { z } from 'zod';

export const aiInfrastructureHealthOutputSchema = z.object({
  provider: z.string(),
  message: z.string(),
  correlationId: z.uuid(),
});

export type AIInfrastructureHealthOutput = z.infer<typeof aiInfrastructureHealthOutputSchema>;

import { z } from 'zod';

export const resumeUploadBodySchema = z.object({}).passthrough();

export const resumeAnalyzeBodySchema = z
  .object({
    resumeText: z.string().min(50).max(120_000),
  })
  .strict();

export const resumeAnalysisQuerySchema = z
  .object({
    resumeUploadId: z.uuid().optional(),
  })
  .strict();

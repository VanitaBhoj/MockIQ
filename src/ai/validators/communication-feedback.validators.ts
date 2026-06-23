import { z } from 'zod';
import { DifficultyLevel } from '../../generated/prisma/client.js';

export const communicationFeedbackRequestSchema = z
  .object({
    questionText: z.string().trim().min(10).max(4000),
    candidateAnswer: z.string().trim().min(1).max(12000),
    interviewType: z.string().trim().min(2).max(120),
    difficultyLevel: z.enum(DifficultyLevel),
    targetRole: z.string().trim().min(2).max(160),
  })
  .strict();

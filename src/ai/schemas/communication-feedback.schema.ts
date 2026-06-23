import { z } from 'zod';
import { DifficultyLevel } from '../../generated/prisma/client.js';

const scoreSchema = z.number().min(0).max(100);
const feedbackListSchema = z.array(z.string().trim().min(3).max(240)).min(1).max(6);

export const communicationFeedbackInputSchema = z
  .object({
    questionText: z.string().trim().min(10).max(4000),
    candidateAnswer: z.string().trim().min(1).max(12000),
    interviewType: z.string().trim().min(2).max(120),
    difficultyLevel: z.enum(DifficultyLevel),
    targetRole: z.string().trim().min(2).max(160),
  })
  .strict();

export const communicationFeedbackOutputSchema = z
  .object({
    clarityScore: scoreSchema,
    structureScore: scoreSchema,
    confidenceScore: scoreSchema,
    concisenessScore: scoreSchema,
    overallCommunicationScore: scoreSchema,
    strengths: feedbackListSchema,
    improvementAreas: feedbackListSchema,
    rewrittenAnswerSuggestion: z.string().trim().min(20).max(2000),
    explanation: z.string().trim().min(20).max(1200),
  })
  .strict();

export type CommunicationFeedbackAIInput = z.infer<typeof communicationFeedbackInputSchema>;
export type CommunicationFeedbackAIOutput = z.infer<typeof communicationFeedbackOutputSchema>;

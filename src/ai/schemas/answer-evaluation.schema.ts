import { z } from 'zod';
import { DifficultyLevel, QuestionType } from '../../generated/prisma/client.js';

const feedbackListSchema = z.array(z.string().trim().min(3).max(240)).min(1).max(8);

export const answerEvaluationInputSchema = z
  .object({
    question: z.object({
      id: z.uuid(),
      title: z.string().min(3),
      questionText: z.string().min(10),
      expectedAnswer: z.string().nullable(),
      keywords: z.array(z.string()),
      difficulty: z.enum(DifficultyLevel),
      questionType: z.enum(QuestionType),
    }),
    candidateAnswer: z.string().min(1),
    deterministicScore: z.number().min(0).max(100),
    deterministicComponents: z.array(
      z.object({
        name: z.string(),
        score: z.number(),
        maxScore: z.number(),
        reason: z.string(),
      }),
    ),
  })
  .strict();

export const answerEvaluationOutputSchema = z
  .object({
    score: z.number().min(0).max(100),
    confidence: z.number().min(0).max(1),
    strengths: feedbackListSchema,
    weaknesses: feedbackListSchema,
    suggestions: feedbackListSchema,
    explanation: z.string().trim().min(20).max(1200),
    criteriaScores: z
      .object({
        relevance: z.number().min(0).max(100),
        technicalAccuracy: z.number().min(0).max(100),
        completeness: z.number().min(0).max(100),
        communicationQuality: z.number().min(0).max(100),
        problemSolving: z.number().min(0).max(100),
        structure: z.number().min(0).max(100),
      })
      .strict(),
  })
  .strict();

export type AnswerEvaluationAIInput = z.infer<typeof answerEvaluationInputSchema>;
export type AnswerEvaluationAIOutput = z.infer<typeof answerEvaluationOutputSchema>;

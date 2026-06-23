import { z } from 'zod';
import { DifficultyLevel, EvaluationStatus } from '../../generated/prisma/client.js';

const nonEmptyListSchema = z.array(z.string().trim().min(3).max(300)).min(1).max(20);

export const aiPracticePlanInputSchema = z
  .object({
    candidateProfile: z.object({
      fullName: z.string().trim().min(1).max(150),
      education: z.string().nullable(),
      experienceLevel: z.string().nullable(),
      skills: z.array(z.string()),
      resumeSummary: z.string().nullable(),
      targetCompany: z.string().nullable(),
    }),
    session: z.object({
      id: z.uuid(),
      targetRole: z.string().trim().min(2).max(160),
      interviewType: z.string().trim().min(2).max(120),
      difficulty: z.enum(DifficultyLevel),
      duration: z.number().int().positive(),
      totalQuestions: z.number().int().min(0),
      completedAt: z.string().nullable(),
    }),
    evaluation: z.object({
      id: z.uuid(),
      status: z.enum(EvaluationStatus),
      percentage: z.number().nullable(),
      overallScore: z.number().nullable(),
      ruleBasedScore: z.number().nullable(),
      aiScore: z.number().nullable(),
      questionScores: z.unknown().nullable(),
      weaknesses: nonEmptyListSchema,
      suggestions: z.array(z.string().trim().min(3).max(300)).max(20),
      improvementAreas: z.array(z.string().trim().min(3).max(300)).max(20),
    }),
    communicationFeedback: z
      .object({
        clarityScore: z.number().min(0).max(100),
        structureScore: z.number().min(0).max(100),
        confidenceScore: z.number().min(0).max(100),
        concisenessScore: z.number().min(0).max(100),
        overallCommunicationScore: z.number().min(0).max(100),
        improvementAreas: z.array(z.string()),
        explanation: z.string(),
      })
      .nullable(),
    allowedWeaknesses: nonEmptyListSchema,
  })
  .strict();

export const aiPracticePlanOutputSchema = z
  .object({
    summary: z.string().trim().min(20).max(1200),
    tasks: z
      .array(
        z
          .object({
            title: z.string().trim().min(5).max(180),
            description: z.string().trim().min(20).max(1200),
            category: z.string().trim().min(2).max(120),
            priority: z.enum(['Low', 'Medium', 'High']),
            estimatedTimeMinutes: z.number().int().min(10).max(240),
            dueInDays: z.number().int().min(1).max(30),
            reason: z.string().trim().min(15).max(600),
          })
          .strict(),
      )
      .min(1)
      .max(8),
  })
  .strict();

export type AIPracticePlanInput = z.infer<typeof aiPracticePlanInputSchema>;
export type AIPracticePlanOutput = z.infer<typeof aiPracticePlanOutputSchema>;

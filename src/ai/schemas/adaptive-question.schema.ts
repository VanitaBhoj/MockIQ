import { z } from 'zod';
import { DifficultyLevel, QuestionCategory, QuestionType } from '../../generated/prisma/client.js';

const stringListSchema = z
  .array(z.string().trim().min(1).max(80))
  .max(20)
  .transform((items) => [...new Set(items)]);

export const generatedInterviewQuestionSchema = z
  .object({
    title: z.string().trim().min(8).max(180),
    questionText: z.string().trim().min(20).max(2500),
    category: z.enum(QuestionCategory),
    subCategory: z.string().trim().min(1).max(120).nullable(),
    difficulty: z.enum(DifficultyLevel),
    questionType: z.enum(QuestionType),
    expectedAnswer: z.string().trim().min(20).max(3000),
    keywords: stringListSchema,
    tags: stringListSchema,
    targetedWeakAreas: stringListSchema,
    adaptationReason: z.string().trim().min(10).max(500),
  })
  .strict();

export const adaptiveQuestionOutputSchema = z
  .object({
    questions: z.array(generatedInterviewQuestionSchema).min(1).max(10),
  })
  .strict();

export type AdaptiveQuestionAIOutput = z.infer<typeof adaptiveQuestionOutputSchema>;

import { z } from 'zod';
import { DifficultyLevel } from '../../../generated/prisma/client.js';

const difficultyAliasMap = {
  Easy: DifficultyLevel.EASY,
  easy: DifficultyLevel.EASY,
  Medium: DifficultyLevel.MEDIUM,
  medium: DifficultyLevel.MEDIUM,
  Hard: DifficultyLevel.HARD,
  hard: DifficultyLevel.HARD,
} as const;

const difficultySchema = z.preprocess((value) => {
  if (typeof value !== 'string') {
    return value;
  }

  return difficultyAliasMap[value as keyof typeof difficultyAliasMap] ?? value;
}, z.enum(DifficultyLevel));

export const setupInterviewSessionSchema = z
  .object({
    interviewType: z.string().trim().min(2).max(80),
    targetRole: z.string().trim().min(2).max(120),
    difficulty: difficultySchema,
    language: z.string().trim().min(2).max(80).default('English'),
    templateId: z.uuid(),
  })
  .strict();

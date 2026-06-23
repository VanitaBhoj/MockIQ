import { z } from 'zod';
import { DifficultyLevel, QuestionCategory, QuestionType } from '../../generated/prisma/client.js';

const normalizeEnum = <TEnum extends string>(aliases: Record<string, TEnum>) =>
  z.preprocess((value) => {
    if (typeof value !== 'string') {
      return value;
    }

    return aliases[value] ?? value;
  }, z.string());

const categorySchema = normalizeEnum({
  Technical: QuestionCategory.TECHNICAL,
  technical: QuestionCategory.TECHNICAL,
  Behavioral: QuestionCategory.BEHAVIORAL,
  behavioral: QuestionCategory.BEHAVIORAL,
  HR: QuestionCategory.HR,
  hr: QuestionCategory.HR,
  Aptitude: QuestionCategory.APTITUDE,
  aptitude: QuestionCategory.APTITUDE,
  SystemDesign: QuestionCategory.SYSTEM_DESIGN,
  systemDesign: QuestionCategory.SYSTEM_DESIGN,
  system_design: QuestionCategory.SYSTEM_DESIGN,
  SYSTEM_DESIGN: QuestionCategory.SYSTEM_DESIGN,
}).pipe(z.enum(QuestionCategory));

const difficultySchema = normalizeEnum({
  Easy: DifficultyLevel.EASY,
  easy: DifficultyLevel.EASY,
  Medium: DifficultyLevel.MEDIUM,
  medium: DifficultyLevel.MEDIUM,
  Hard: DifficultyLevel.HARD,
  hard: DifficultyLevel.HARD,
}).pipe(z.enum(DifficultyLevel));

const questionTypeSchema = normalizeEnum({
  Text: QuestionType.TEXT,
  text: QuestionType.TEXT,
  Coding: QuestionType.CODING,
  coding: QuestionType.CODING,
  MCQ: QuestionType.MCQ,
  mcq: QuestionType.MCQ,
}).pipe(z.enum(QuestionType));

export const adaptiveQuestionRequestSchema = z
  .object({
    targetRole: z.string().trim().min(2).max(120).optional(),
    interviewType: z.string().trim().min(2).max(80).optional(),
    difficulty: difficultySchema,
    category: categorySchema.optional(),
    questionType: questionTypeSchema.default(QuestionType.TEXT),
    questionCount: z.coerce.number().int().min(1).max(10).default(5),
    weakAreas: z.array(z.string().trim().min(2).max(120)).max(10).optional(),
    excludeQuestionIds: z.array(z.uuid()).max(50).optional(),
    resumeContext: z.object({
      role: z.string().trim().min(2).max(160),
      experience: z.string().trim().min(2).max(80),
      projects: z.array(z.object({
        name: z.string().trim().min(2).max(180),
        description: z.string().trim().max(600),
        techStack: z.array(z.string().trim().min(1).max(80)).max(20),
      })).min(1).max(15),
      skills: z.object({
        languages: z.array(z.string().trim().min(1).max(80)).max(30),
        frameworks: z.array(z.string().trim().min(1).max(80)).max(30),
        databases: z.array(z.string().trim().min(1).max(80)).max(30),
        tools: z.array(z.string().trim().min(1).max(80)).max(30),
        otherSkills: z.array(z.string().trim().min(1).max(80)).max(30),
      }),
    }),
  })
  .strict();

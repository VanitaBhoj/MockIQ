import { z } from 'zod';
import { DifficultyLevel, QuestionCategory, QuestionStatus, QuestionType } from '../../../generated/prisma/client.js';

const nullableTrimmedText = (max: number) =>
  z.preprocess((value) => {
    if (typeof value === 'string') {
      const trimmed = value.trim();
      return trimmed.length > 0 ? trimmed : null;
    }

    return value;
  }, z.string().max(max).nullable().optional());

const stringListSchema = z
  .array(z.string().trim().min(1).max(60))
  .max(25)
  .transform((items) => Array.from(new Set(items)));

const roleAliasMap = {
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
} as const;

const difficultyAliasMap = {
  Easy: DifficultyLevel.EASY,
  easy: DifficultyLevel.EASY,
  Medium: DifficultyLevel.MEDIUM,
  medium: DifficultyLevel.MEDIUM,
  Hard: DifficultyLevel.HARD,
  hard: DifficultyLevel.HARD,
} as const;

const questionTypeAliasMap = {
  Text: QuestionType.TEXT,
  text: QuestionType.TEXT,
  Coding: QuestionType.CODING,
  coding: QuestionType.CODING,
  MCQ: QuestionType.MCQ,
  mcq: QuestionType.MCQ,
} as const;

const normalizeEnum = <TEnum extends string>(aliases: Record<string, TEnum>) =>
  z.preprocess((value) => {
    if (typeof value !== 'string') {
      return value;
    }

    return aliases[value] ?? value;
  }, z.string());

const categorySchema = normalizeEnum(roleAliasMap).pipe(z.enum(QuestionCategory));
const difficultySchema = normalizeEnum(difficultyAliasMap).pipe(z.enum(DifficultyLevel));
const questionTypeSchema = normalizeEnum(questionTypeAliasMap).pipe(z.enum(QuestionType));

export const createQuestionSchema = z
  .object({
    title: z.string().trim().min(3).max(180),
    questionText: z.string().trim().min(10).max(5000),
    category: categorySchema,
    subCategory: nullableTrimmedText(120),
    difficulty: difficultySchema.default(DifficultyLevel.MEDIUM),
    questionType: questionTypeSchema.default(QuestionType.TEXT),
    expectedAnswer: nullableTrimmedText(5000),
    keywords: stringListSchema.default([]),
    tags: stringListSchema.default([]),
  })
  .strict();

export const updateQuestionSchema = createQuestionSchema
  .partial()
  .extend({
    status: z.enum(QuestionStatus).optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one question field is required.',
  });

export const questionIdParamsSchema = z.object({
  id: z.uuid(),
});

export const listQuestionsQuerySchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  search: z.string().trim().optional(),
  category: categorySchema.optional(),
  difficulty: difficultySchema.optional(),
  questionType: questionTypeSchema.optional(),
  status: z.enum(QuestionStatus).optional(),
  tag: z.string().trim().optional(),
});

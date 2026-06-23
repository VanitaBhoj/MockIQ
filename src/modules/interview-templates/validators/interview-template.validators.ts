import { z } from 'zod';
import { DifficultyLevel, InterviewTemplateStatus } from '../../../generated/prisma/client.js';

const nullableTrimmedText = (max: number) =>
  z.preprocess((value) => {
    if (typeof value === 'string') {
      const trimmed = value.trim();
      return trimmed.length > 0 ? trimmed : null;
    }

    return value;
  }, z.string().max(max).nullable().optional());

const difficultyAliasMap = {
  Easy: DifficultyLevel.EASY,
  easy: DifficultyLevel.EASY,
  Medium: DifficultyLevel.MEDIUM,
  medium: DifficultyLevel.MEDIUM,
  Hard: DifficultyLevel.HARD,
  hard: DifficultyLevel.HARD,
} as const;

const statusAliasMap = {
  Draft: InterviewTemplateStatus.DRAFT,
  draft: InterviewTemplateStatus.DRAFT,
  Published: InterviewTemplateStatus.PUBLISHED,
  published: InterviewTemplateStatus.PUBLISHED,
  Archived: InterviewTemplateStatus.ARCHIVED,
  archived: InterviewTemplateStatus.ARCHIVED,
} as const;

const normalizeEnum = <TEnum extends string>(aliases: Record<string, TEnum>) =>
  z.preprocess((value) => {
    if (typeof value !== 'string') {
      return value;
    }

    return aliases[value] ?? value;
  }, z.string());

const difficultySchema = normalizeEnum(difficultyAliasMap).pipe(z.enum(DifficultyLevel));
const statusSchema = normalizeEnum(statusAliasMap).pipe(z.enum(InterviewTemplateStatus));
const questionIdsSchema = z.array(z.uuid()).min(1).max(50).refine(
  (ids) => new Set(ids).size === ids.length,
  { message: 'Question IDs must be unique.' },
);

export const createInterviewTemplateSchema = z
  .object({
    title: z.string().trim().min(3).max(160),
    description: nullableTrimmedText(2000),
    interviewType: z.string().trim().min(2).max(80),
    targetRole: z.string().trim().min(2).max(120),
    difficulty: difficultySchema.default(DifficultyLevel.MEDIUM),
    duration: z.number().int().min(5).max(240),
    questionIds: questionIdsSchema,
    status: statusSchema.default(InterviewTemplateStatus.DRAFT),
  })
  .strict();

export const updateInterviewTemplateSchema = createInterviewTemplateSchema
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one template field is required.',
  });

export const interviewTemplateIdParamsSchema = z.object({
  id: z.uuid(),
});

export const listInterviewTemplatesQuerySchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  search: z.string().trim().optional(),
  difficulty: difficultySchema.optional(),
  interviewType: z.string().trim().optional(),
  targetRole: z.string().trim().optional(),
  status: statusSchema.optional(),
});

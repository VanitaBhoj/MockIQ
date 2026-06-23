import { z } from 'zod';
import type { CreateQuestionPayload, UpdateQuestionPayload } from '@/features/questions/types/question.types';

const nullableText = (value: string): string | null => {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};

export const questionFormSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters.').max(180),
  questionText: z.string().trim().min(10, 'Question text must be at least 10 characters.').max(5000),
  category: z.enum(['TECHNICAL', 'BEHAVIORAL', 'HR', 'APTITUDE', 'SYSTEM_DESIGN']),
  subCategory: z.string().max(120),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']),
  questionType: z.enum(['TEXT', 'CODING', 'MCQ']),
  expectedAnswer: z.string().max(5000),
  keywordsText: z.string().max(1000),
  tagsText: z.string().max(1000),
  status: z.enum(['DRAFT', 'ACTIVE', 'INACTIVE', 'ARCHIVED']).optional(),
});

export type QuestionFormValues = z.infer<typeof questionFormSchema>;

export const parseListText = (value: string): string[] =>
  Array.from(
    new Set(
      value
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  ).slice(0, 25);

export const toCreateQuestionPayload = (values: QuestionFormValues): CreateQuestionPayload => ({
  title: values.title,
  questionText: values.questionText,
  category: values.category,
  subCategory: nullableText(values.subCategory),
  difficulty: values.difficulty,
  questionType: values.questionType,
  expectedAnswer: nullableText(values.expectedAnswer),
  keywords: parseListText(values.keywordsText),
  tags: parseListText(values.tagsText),
});

export const toUpdateQuestionPayload = (values: QuestionFormValues): UpdateQuestionPayload => ({
  ...toCreateQuestionPayload(values),
  ...(values.status ? { status: values.status } : {}),
});

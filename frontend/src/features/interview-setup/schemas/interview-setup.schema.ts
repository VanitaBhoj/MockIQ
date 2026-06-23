import { z } from 'zod';

export const interviewSetupSchema = z.object({
  interviewType: z.string().trim().min(2, 'Interview type is required.').max(80),
  targetRole: z.string().trim().min(2, 'Target role is required.').max(120),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']),
  language: z.string().trim().min(2, 'Preferred language is required.').max(80),
  templateId: z.string().uuid('Select a valid template.'),
  mode: z.enum(['QUESTION_BANK', 'ADAPTIVE_AI']),
  questionType: z.enum(['TEXT', 'CODING', 'MCQ']),
  questionCount: z.number().int().min(1).max(10),
});

export type InterviewSetupFormValues = z.infer<typeof interviewSetupSchema>;

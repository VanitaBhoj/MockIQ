import { z } from 'zod';
import type { RequestHandler } from 'express';
import { InterviewMode } from '../../generated/prisma/client.js';
import { HttpError } from '../../common/http-error.js';
import { httpStatus } from '../../common/http-status.js';

const requiredTrimmedString = (message: string, max: number) =>
  z.string({ error: message }).trim().min(1, message).max(max);

export const generateInterviewQuestionsSchema = z
  .object({
    role: requiredTrimmedString('Role is required.', 160),
    experience: requiredTrimmedString('Experience is required.', 80),
    mode: z.preprocess(
      (value) => typeof value === 'string' ? value.trim().toUpperCase() : value,
      z.enum(InterviewMode, {
        error: (issue) => issue.input === undefined || issue.input === ''
          ? 'Interview mode is required.'
          : 'Interview mode must be HR or TECH.',
      }),
    ),
    resumeText: requiredTrimmedString('Resume text is required.', 30_000)
      .transform((value) => value.replace(/\s+/g, ' ')),
  })
  .strict();

export const interviewResumeContextSchema = z
  .object({
    role: z.string().trim().min(1).max(160),
    experience: z.string().trim().min(1).max(80),
    projects: z.array(z.object({
      name: z.string().trim().min(1).max(180),
      description: z.string().trim().max(800),
      techStack: z.array(z.string().trim().min(1).max(80)).max(20),
    }).strict()).max(15),
    skills: z.array(z.string().trim().min(1).max(80)).max(40),
  })
  .strict();

export const generatedInterviewQuestionsSchema = z
  .object({
    questions: z.array(z.object({
      question: z.string().trim().min(10).max(2000),
    }).strict()).length(10),
  })
  .strict();

export const interviewResumeAIInputSchema = z.object({
  role: z.string(),
  experience: z.string(),
  resumeText: z.string(),
});

export const interviewQuestionAIInputSchema = z.object({
  role: z.string(),
  experience: z.string(),
  mode: z.enum(InterviewMode),
  resumeData: interviewResumeContextSchema,
});

export const validateGenerateInterviewQuestions: RequestHandler = (req, _res, next) => {
  const parsed = generateInterviewQuestionsSchema.safeParse(req.body);
  if (!parsed.success) {
    next(new HttpError(
      httpStatus.UNPROCESSABLE_ENTITY,
      'VALIDATION_ERROR',
      parsed.error.issues[0]?.message ?? 'Request validation failed.',
      parsed.error.issues,
    ));
    return;
  }

  req.body = parsed.data;
  next();
};

export const interviewParamsSchema = z.object({
  interviewId: z.uuid('A valid interview ID is required.'),
}).strict();

export const submitAnswerParamsSchema = z.object({
  interviewId: z.uuid('A valid interview ID is required.'),
  questionId: z.uuid('A valid question ID is required.'),
}).strict();

export const submitAnswerSchema = z.object({
  answer: requiredTrimmedString('Answer is required.', 20_000),
}).strict();

export const answerEvaluationInputSchema = z.object({
  interview: z.object({
    role: z.string(),
    experience: z.string(),
    mode: z.enum(InterviewMode),
    resumeText: z.string(),
  }),
  question: z.object({
    text: z.string(),
    difficulty: z.string(),
  }),
  answer: z.string(),
});

export const answerEvaluationOutputSchema = z.object({
  confidence: z.number().min(0).max(100),
  communication: z.number().min(0).max(100),
  correctness: z.number().min(0).max(100),
  finalScore: z.number().min(0).max(100),
  feedback: z.string().trim().min(2).max(3000),
}).strict();

const createValidationMiddleware = (schema: z.ZodType, source: 'body' | 'params'): RequestHandler =>
  (req, _res, next) => {
    const parsed = schema.safeParse(req[source]);
    if (!parsed.success) {
      next(new HttpError(
        httpStatus.UNPROCESSABLE_ENTITY,
        'VALIDATION_ERROR',
        parsed.error.issues[0]?.message ?? 'Request validation failed.',
        parsed.error.issues,
      ));
      return;
    }

    if (source === 'body') req.body = parsed.data;
    else req.params = parsed.data as typeof req.params;
    next();
  };

export const validateSubmitAnswerParams = createValidationMiddleware(submitAnswerParamsSchema, 'params');
export const validateSubmitAnswer = createValidationMiddleware(submitAnswerSchema, 'body');
export const validateInterviewParams = createValidationMiddleware(interviewParamsSchema, 'params');

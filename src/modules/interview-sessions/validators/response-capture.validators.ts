import { z } from 'zod';
import { ResponseStatus } from '../../../generated/prisma/client.js';

const statusAliasMap = {
  Draft: ResponseStatus.DRAFT,
  draft: ResponseStatus.DRAFT,
  Submitted: ResponseStatus.SUBMITTED,
  submitted: ResponseStatus.SUBMITTED,
} as const;

const responseStatusSchema = z.preprocess((value) => {
  if (typeof value !== 'string') {
    return value;
  }

  return statusAliasMap[value as keyof typeof statusAliasMap] ?? value;
}, z.enum(ResponseStatus));

export const createResponseSchema = z
  .object({
    questionId: z.uuid(),
    answerText: z.string().trim().min(1).max(10000),
    status: responseStatusSchema.default(ResponseStatus.DRAFT),
    timeTakenSeconds: z.number().int().min(0).max(24 * 60 * 60).optional(),
  })
  .strict();

export const updateResponseSchema = z
  .object({
    answerText: z.string().trim().min(1).max(10000).optional(),
    status: responseStatusSchema.optional(),
    timeTakenSeconds: z.number().int().min(0).max(24 * 60 * 60).optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one response field is required.',
  });

export const responseParamsSchema = z.object({
  sessionId: z.uuid(),
});

export const responseDetailParamsSchema = z.object({
  sessionId: z.uuid(),
  responseId: z.uuid(),
});

import type { z } from 'zod';
import { AIOutputValidationError } from '../services/ai.errors.js';

export const parseJsonObject = (content: string): unknown => {
  try {
    return JSON.parse(content);
  } catch (error) {
    throw new AIOutputValidationError('AI response was not valid JSON.', error);
  }
};

export const validateStructuredOutput = <TOutput>(content: string, schema: z.ZodType<TOutput>): TOutput => {
  const parsed = parseJsonObject(content);
  const result = schema.safeParse(parsed);

  if (!result.success) {
    throw new AIOutputValidationError('AI response did not match the expected schema.', result.error.issues);
  }

  return result.data;
};

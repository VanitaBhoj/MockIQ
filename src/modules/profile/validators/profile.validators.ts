import { z } from 'zod';

const optionalNullableText = (max: number) =>
  z.preprocess((value) => {
    if (typeof value === 'string') {
      const trimmed = value.trim();
      return trimmed.length > 0 ? trimmed : null;
    }

    return value;
  }, z.string().max(max).nullable().optional());

export const updateProfileSchema = z
  .object({
    fullName: z.string().trim().min(2).max(150).optional(),
    education: optionalNullableText(200),
    experienceLevel: optionalNullableText(80),
    skills: z
      .array(z.string().trim().min(1).max(80))
      .max(30)
      .transform((skills) => Array.from(new Set(skills)))
      .optional(),
    resumeSummary: optionalNullableText(2000),
    preferredRole: optionalNullableText(120),
    targetCompany: optionalNullableText(160),
    targetInterviewType: optionalNullableText(80),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one profile field is required.',
  });

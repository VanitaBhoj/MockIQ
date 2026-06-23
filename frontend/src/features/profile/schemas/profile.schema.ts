import { z } from 'zod';

export const profileFormSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters.').max(150),
  education: z.string().max(200, 'Education must be 200 characters or fewer.'),
  experienceLevel: z.string().max(80, 'Experience level must be 80 characters or fewer.'),
  skillsText: z.string().max(1200),
  resumeSummary: z.string().max(2000, 'Resume summary must be 2000 characters or fewer.'),
  preferredRole: z.string().max(120, 'Preferred role must be 120 characters or fewer.'),
  targetCompany: z.string().max(160, 'Target company must be 160 characters or fewer.'),
  targetInterviewType: z.string().max(80, 'Target interview type must be 80 characters or fewer.'),
});

export type ProfileFormValues = z.infer<typeof profileFormSchema>;

export const parseSkills = (value: string): string[] =>
  Array.from(
    new Set(
      value
        .split(',')
        .map((skill) => skill.trim())
        .filter(Boolean),
    ),
  ).slice(0, 30);

export const nullableText = (value: string): string | null => {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};

import type { CandidateProfile } from '@/features/profile/types/profile.types';

export const profileCompletionFields = [
  { key: 'education', label: 'College / institute, degree, branch, graduation year' },
  { key: 'experienceLevel', label: 'Experience level' },
  { key: 'skills', label: 'Skills' },
  { key: 'resumeSummary', label: 'Resume summary' },
  { key: 'preferredRole', label: 'Preferred role' },
  { key: 'targetCompany', label: 'Target company' },
  { key: 'targetInterviewType', label: 'Target interview type' },
] as const;

export function getMissingProfileFields(profile: CandidateProfile | null): string[] {
  return profileCompletionFields
    .filter((field) => {
      const value = profile?.[field.key];

      if (Array.isArray(value)) {
        return value.length === 0;
      }

      return !value || value.trim().length === 0;
    })
    .map((field) => field.label);
}

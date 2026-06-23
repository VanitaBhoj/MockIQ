import type { CandidateProfileDto, UpdateProfileDto } from '../dto/profile.dto.js';

type CompletionSource = Omit<CandidateProfileDto, 'profileCompletion'>;

const isCompleteValue = (value: string | string[] | null | undefined): boolean => {
  if (Array.isArray(value)) {
    return value.length > 0;
  }

  return typeof value === 'string' && value.trim().length > 0;
};

export class ProfileCompletionService {
  calculate(profile: CompletionSource): number {
    const fields = [
      profile.education,
      profile.experienceLevel,
      profile.skills,
      profile.resumeSummary,
      profile.preferredRole,
      profile.targetCompany,
      profile.targetInterviewType,
    ];

    const completedFields = fields.filter(isCompleteValue).length;
    return Math.round((completedFields / fields.length) * 100);
  }

  mergeForCalculation(
    current: CompletionSource | null,
    update: UpdateProfileDto,
  ): CompletionSource {
    return {
      education: update.education !== undefined ? update.education : current?.education ?? null,
      experienceLevel:
        update.experienceLevel !== undefined ? update.experienceLevel : current?.experienceLevel ?? null,
      skills: update.skills !== undefined ? update.skills : current?.skills ?? [],
      resumeSummary: update.resumeSummary !== undefined ? update.resumeSummary : current?.resumeSummary ?? null,
      preferredRole: update.preferredRole !== undefined ? update.preferredRole : current?.preferredRole ?? null,
      targetCompany: update.targetCompany !== undefined ? update.targetCompany : current?.targetCompany ?? null,
      targetInterviewType:
        update.targetInterviewType !== undefined ? update.targetInterviewType : current?.targetInterviewType ?? null,
    };
  }
}

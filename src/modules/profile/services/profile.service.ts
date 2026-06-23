import { AuditAction } from '../../../generated/prisma/client.js';
import { hasUserAccess } from '../../../auth/role-access.js';
import { AuditRepository } from '../../../auth/repositories/audit.repository.js';
import { HttpError } from '../../../common/http-error.js';
import { httpStatus } from '../../../common/http-status.js';
import type { AuthContext } from '../../../auth/types/auth.types.js';
import type { ProfileDto, UpdateProfileDto } from '../dto/profile.dto.js';
import { ProfileRepository, type ProfileUserRecord } from '../repositories/profile.repository.js';
import { ProfileCompletionService } from './profile-completion.service.js';

const candidateFields: Array<keyof UpdateProfileDto> = [
  'education',
  'experienceLevel',
  'skills',
  'resumeSummary',
  'preferredRole',
  'targetCompany',
  'targetInterviewType',
];

const hasCandidateFields = (dto: UpdateProfileDto): boolean =>
  candidateFields.some((field) => dto[field] !== undefined);

const toProfileDto = (record: ProfileUserRecord): ProfileDto => ({
  id: record.id,
  email: record.email,
  fullName: record.fullName,
  role: record.role,
  status: record.status,
  candidateProfile: record.candidateProfile
    ? {
        education: record.candidateProfile.education,
        experienceLevel: record.candidateProfile.experienceLevel,
        skills: record.candidateProfile.skills,
        resumeSummary: record.candidateProfile.resumeSummary,
        preferredRole: record.candidateProfile.targetRole,
        targetCompany: record.candidateProfile.targetCompany,
        targetInterviewType: record.candidateProfile.targetInterviewType,
        profileCompletion: record.candidateProfile.profileCompletion,
      }
    : null,
});

export class ProfileService {
  constructor(
    private readonly profileRepository = new ProfileRepository(),
    private readonly completionService = new ProfileCompletionService(),
    private readonly auditRepository = new AuditRepository(),
  ) {}

  async getProfile(userId: string): Promise<ProfileDto> {
    const profile = await this.profileRepository.findByUserId(userId);

    if (!profile || profile.deletedAt) {
      throw new HttpError(httpStatus.NOT_FOUND, 'PROFILE_NOT_FOUND', 'Profile was not found.');
    }

    return toProfileDto(profile);
  }

  async updateProfile(userId: string, dto: UpdateProfileDto, context: AuthContext): Promise<ProfileDto> {
    const currentProfile = await this.profileRepository.findByUserId(userId);

    if (!currentProfile || currentProfile.deletedAt) {
      throw new HttpError(httpStatus.NOT_FOUND, 'PROFILE_NOT_FOUND', 'Profile was not found.');
    }

    if (!hasUserAccess(currentProfile.role) && hasCandidateFields(dto)) {
      throw new HttpError(
        httpStatus.FORBIDDEN,
        'CANDIDATE_PROFILE_ONLY',
        'Candidate profile fields can only be updated by candidate users.',
      );
    }

    if (dto.fullName) {
      await this.profileRepository.updateUserFullName(userId, dto.fullName);
    }

    if (hasUserAccess(currentProfile.role) && hasCandidateFields(dto)) {
      const currentCandidateProfile = currentProfile.candidateProfile
        ? toProfileDto(currentProfile).candidateProfile
        : null;
      const mergedProfile = this.completionService.mergeForCalculation(currentCandidateProfile, dto);
      const profileCompletion = this.completionService.calculate(mergedProfile);

      await this.profileRepository.upsertCandidateProfile(userId, dto, profileCompletion);
    }

    await this.auditRepository.create({
      actorId: userId,
      action: AuditAction.UPDATE,
      entityType: 'UserProfile',
      entityId: userId,
      description: 'User profile updated',
      metadata: {
        updatedFields: Object.keys(dto),
      },
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });

    return this.getProfile(userId);
  }
}

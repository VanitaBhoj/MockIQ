import { prisma } from '../../../database/prisma.js';
import type { Prisma } from '../../../generated/prisma/client.js';
import type { UpdateProfileDto } from '../dto/profile.dto.js';

export const profileUserSelect = {
  id: true,
  email: true,
  fullName: true,
  role: true,
  status: true,
  deletedAt: true,
  candidateProfile: {
    select: {
      id: true,
      education: true,
      experienceLevel: true,
      targetRole: true,
      targetCompany: true,
      targetInterviewType: true,
      skills: true,
      resumeSummary: true,
      profileCompletion: true,
      createdAt: true,
      updatedAt: true,
    },
  },
} satisfies Prisma.UserSelect;

export type ProfileUserRecord = Prisma.UserGetPayload<{
  select: typeof profileUserSelect;
}>;

export class ProfileRepository {
  async findByUserId(userId: string): Promise<ProfileUserRecord | null> {
    return prisma.user.findUnique({
      where: { id: userId },
      select: profileUserSelect,
    });
  }

  async updateUserFullName(userId: string, fullName: string): Promise<void> {
    await prisma.user.update({
      where: { id: userId },
      data: { fullName },
    });
  }

  async upsertCandidateProfile(userId: string, dto: UpdateProfileDto, profileCompletion: number): Promise<void> {
    await prisma.candidateProfile.upsert({
      where: { userId },
      create: {
        userId,
        ...(dto.education !== undefined ? { education: dto.education } : {}),
        ...(dto.experienceLevel !== undefined ? { experienceLevel: dto.experienceLevel } : {}),
        ...(dto.preferredRole !== undefined ? { targetRole: dto.preferredRole } : {}),
        ...(dto.targetCompany !== undefined ? { targetCompany: dto.targetCompany } : {}),
        ...(dto.targetInterviewType !== undefined ? { targetInterviewType: dto.targetInterviewType } : {}),
        skills: dto.skills ?? [],
        ...(dto.resumeSummary !== undefined ? { resumeSummary: dto.resumeSummary } : {}),
        profileCompletion,
      },
      update: {
        ...(dto.education !== undefined ? { education: dto.education } : {}),
        ...(dto.experienceLevel !== undefined ? { experienceLevel: dto.experienceLevel } : {}),
        ...(dto.preferredRole !== undefined ? { targetRole: dto.preferredRole } : {}),
        ...(dto.targetCompany !== undefined ? { targetCompany: dto.targetCompany } : {}),
        ...(dto.targetInterviewType !== undefined ? { targetInterviewType: dto.targetInterviewType } : {}),
        ...(dto.skills !== undefined ? { skills: dto.skills } : {}),
        ...(dto.resumeSummary !== undefined ? { resumeSummary: dto.resumeSummary } : {}),
        profileCompletion,
      },
    });
  }
}

import { prisma } from '../../../database/prisma.js';
import type { AIProvider, Prisma } from '../../../generated/prisma/client.js';

const resumeUploadSelect = {
  id: true,
  candidateId: true,
  originalFileName: true,
  mimeType: true,
  fileSizeBytes: true,
  storageProvider: true,
  storageBucket: true,
  storageKey: true,
  fileHash: true,
  extractedTextHash: true,
  extractedTextLength: true,
  uploadedAt: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.ResumeUploadSelect;

const resumeAnalysisSelect = {
  id: true,
  resumeUploadId: true,
  candidateId: true,
  aiCorrelationId: true,
  provider: true,
  model: true,
  promptVersion: true,
  summary: true,
  primaryRole: true,
  interviewType: true,
  experienceLevel: true,
  experience: true,
  projects: true,
  skills: true,
  certifications: true,
  detectedSkills: true,
  missingSkills: true,
  projectStrengths: true,
  improvementSuggestions: true,
  recommendedRoles: true,
  interviewFocusAreas: true,
  resumeScore: true,
  confidence: true,
  fallbackUsed: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.ResumeAnalysisSelect;

const candidateProfileForResumeSelect = {
  id: true,
  fullName: true,
  candidateProfile: {
    select: {
      targetRole: true,
      targetInterviewType: true,
      education: true,
      experienceLevel: true,
      skills: true,
    },
  },
} satisfies Prisma.UserSelect;

export type ResumeUploadRecord = Prisma.ResumeUploadGetPayload<{
  select: typeof resumeUploadSelect;
}>;

export type ResumeAnalysisRecord = Prisma.ResumeAnalysisGetPayload<{
  select: typeof resumeAnalysisSelect;
}>;

export type CandidateProfileForResumeRecord = Prisma.UserGetPayload<{
  select: typeof candidateProfileForResumeSelect;
}>;

export class ResumeRepository {
  async findCandidateProfile(candidateId: string): Promise<CandidateProfileForResumeRecord | null> {
    return prisma.user.findUnique({
      where: { id: candidateId },
      select: candidateProfileForResumeSelect,
    });
  }

  async createUpload(data: {
    candidateId: string;
    originalFileName: string;
    mimeType: string;
    fileSizeBytes: number;
    storageProvider: string;
    storageBucket: string | null;
    storageKey: string;
    fileHash: string;
    extractedTextHash: string;
    extractedTextLength: number;
  }): Promise<ResumeUploadRecord> {
    return prisma.resumeUpload.create({
      data,
      select: resumeUploadSelect,
    });
  }

  async createAnalysis(data: {
    resumeUploadId: string;
    candidateId: string;
    aiCorrelationId: string | null;
    provider: AIProvider;
    model: string;
    promptVersion: string;
    summary: string;
    primaryRole: string;
    interviewType: string;
    experienceLevel: string;
    experience: Prisma.InputJsonValue;
    projects: Prisma.InputJsonValue;
    skills: Prisma.InputJsonValue;
    certifications: Prisma.InputJsonValue;
    detectedSkills: Prisma.InputJsonValue;
    missingSkills: Prisma.InputJsonValue;
    projectStrengths: Prisma.InputJsonValue;
    improvementSuggestions: Prisma.InputJsonValue;
    recommendedRoles: Prisma.InputJsonValue;
    interviewFocusAreas: Prisma.InputJsonValue;
    resumeScore: number;
    confidence: number;
    fallbackUsed: boolean;
  }): Promise<ResumeAnalysisRecord> {
    return prisma.resumeAnalysis.create({
      data,
      select: resumeAnalysisSelect,
    });
  }

  async findLatestAnalysisByCandidate(candidateId: string): Promise<ResumeAnalysisRecord | null> {
    return prisma.resumeAnalysis.findFirst({
      where: { candidateId },
      orderBy: { createdAt: 'desc' },
      select: resumeAnalysisSelect,
    });
  }

  async findAnalysisByCandidateAndUpload(data: {
    candidateId: string;
    resumeUploadId: string;
  }): Promise<ResumeAnalysisRecord | null> {
    return prisma.resumeAnalysis.findFirst({
      where: {
        candidateId: data.candidateId,
        resumeUploadId: data.resumeUploadId,
      },
      orderBy: { createdAt: 'desc' },
      select: resumeAnalysisSelect,
    });
  }
}

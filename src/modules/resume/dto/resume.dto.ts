import type { AIProvider } from '../../../generated/prisma/client.js';

export type ResumeAnalysisResultDto = {
  role: string;
  interviewType: string;
  experienceLevel: string;
  experience: Array<{
    title: string;
    company: string;
    duration: string;
    responsibilities: string[];
  }>;
  projects: Array<{
    name: string;
    description: string;
    technologies: string[];
  }>;
  skills: string[];
  certifications: string[];
  summary: string;
  detectedSkills: string[];
  missingSkills: string[];
  projectStrengths: string[];
  improvementSuggestions: string[];
  recommendedRoles: string[];
  interviewFocusAreas: string[];
  resumeScore: number;
};

export type ResumeInterviewAnalysisDto = {
  role: string;
  experience: string;
  cleanResumeText: string;
  projects: Array<{
    name: string;
    description: string;
    techStack: string[];
  }>;
  skills: {
    languages: string[];
    frameworks: string[];
    databases: string[];
    tools: string[];
    otherSkills: string[];
  };
  certifications: string[];
};

export type ResumeAnalysisDto = ResumeAnalysisResultDto & {
  id: string;
  resumeUploadId: string;
  createdAt: string;
  aiMetadata: {
    provider: AIProvider;
    model: string;
    promptVersion: string;
    timestamp: string;
    confidence: number;
    correlationId: string | null;
    fallbackUsed: boolean;
  };
};

export type ResumeUploadResponseDto = {
  resumeUpload: {
    id: string;
    originalFileName: string;
    mimeType: string;
    fileSizeBytes: number;
    uploadedAt: string;
  };
  analysis: ResumeAnalysisDto;
  extractedResume: {
    interviewType: string;
  } & ResumeInterviewAnalysisDto;
};

export type ResumeExperience = {
  title: string;
  company: string;
  duration: string;
  responsibilities: string[];
};

export type ResumeProject = {
  name: string;
  description: string;
  technologies: string[];
};

export type ResumeAnalysis = {
  id: string;
  resumeUploadId: string;
  role: string;
  interviewType: string;
  experienceLevel: string;
  experience: ResumeExperience[];
  projects: ResumeProject[];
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
  createdAt: string;
  aiMetadata: {
    provider: string;
    model: string;
    promptVersion: string;
    timestamp: string;
    confidence: number;
    correlationId: string | null;
    fallbackUsed: boolean;
  };
};

export type ResumeInterviewAnalysis = {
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

export type ResumeUploadResult = {
  resumeUpload: {
    id: string;
    originalFileName: string;
    mimeType: string;
    fileSizeBytes: number;
    uploadedAt: string;
  };
  analysis: ResumeAnalysis;
  extractedResume: ResumeInterviewAnalysis & {
    interviewType: string;
  };
};

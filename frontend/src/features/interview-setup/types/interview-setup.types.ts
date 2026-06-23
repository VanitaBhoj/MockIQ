import type { DifficultyLevel, QuestionCategory, QuestionType } from '@/features/questions/types/question.types';

export type InterviewTemplateStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

export type InterviewTemplate = {
  id: string;
  title: string;
  description: string | null;
  interviewType: string;
  targetRole: string;
  difficulty: DifficultyLevel;
  duration: number;
  totalQuestions: number;
  status: InterviewTemplateStatus;
  createdBy: {
    id: string;
    fullName: string;
    email: string;
  };
  questions: Array<{
    id: string;
    title: string;
    category: string;
    difficulty: string;
    questionType: string;
    order: number;
  }>;
  createdAt: string;
  updatedAt: string;
};

export type InterviewTemplateListResult = {
  items: InterviewTemplate[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
};

export type SetupInterviewSessionPayload = {
  interviewType: string;
  targetRole: string;
  difficulty: DifficultyLevel;
  language: string;
  templateId: string;
};

export type InterviewSessionSetupResponse = {
  id: string;
  candidateId: string;
  templateId: string | null;
  status: string;
  startedAt: string | null;
  completedAt: string | null;
  duration: number;
  score: string | null;
  currentQuestionOrder?: number;
  language: string;
  targetRole: string;
  difficulty: DifficultyLevel;
  totalQuestions: number;
  template: {
    id: string;
    title: string;
    interviewType: string;
  } | null;
  questions: Array<{
    id: string;
    title: string;
    order: number;
  }>;
  createdAt: string;
};

export type AdaptiveQuestionPayload = {
  targetRole: string;
  interviewType: string;
  difficulty: DifficultyLevel;
  category?: QuestionCategory;
  questionType?: QuestionType;
  questionCount?: number;
  resumeContext: {
    role: string;
    experience: string;
    projects: Array<{ name: string; description: string; techStack: string[] }>;
    skills: {
      languages: string[];
      frameworks: string[];
      databases: string[];
      tools: string[];
      otherSkills: string[];
    };
  };
};

export type AdaptiveQuestionResponse = {
  questions: Array<{
    title: string;
    questionText: string;
    category: QuestionCategory;
    subCategory: string | null;
    difficulty: DifficultyLevel;
    questionType: QuestionType;
    expectedAnswer: string;
    keywords: string[];
    tags: string[];
    targetedWeakAreas: string[];
    adaptationReason: string;
  }>;
  source: 'AI' | 'RESUME_FALLBACK';
  correlationId: string | null;
  promptVersion: string;
};

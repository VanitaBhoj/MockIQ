import type { DifficultyLevel, QuestionCategory, QuestionType } from '../../generated/prisma/client.js';

export type AdaptiveQuestionRequestDto = {
  targetRole?: string;
  interviewType?: string;
  difficulty: DifficultyLevel;
  category?: QuestionCategory;
  questionType?: QuestionType;
  questionCount?: number;
  weakAreas?: string[];
  excludeQuestionIds?: string[];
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

export type GeneratedInterviewQuestionDto = {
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
};

export type AdaptiveQuestionResponseDto = {
  questions: GeneratedInterviewQuestionDto[];
  source: 'AI' | 'RESUME_FALLBACK';
  correlationId: string | null;
  promptVersion: string;
};

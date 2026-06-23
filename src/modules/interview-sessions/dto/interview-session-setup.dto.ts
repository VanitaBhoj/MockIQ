import type { DifficultyLevel, InterviewSessionStatus } from '../../../generated/prisma/client.js';

export type SetupInterviewSessionDto = {
  interviewType: string;
  targetRole: string;
  difficulty: DifficultyLevel;
  language: string;
  templateId: string;
};

export type InterviewSessionSetupResponseDto = {
  id: string;
  candidateId: string;
  templateId: string | null;
  status: InterviewSessionStatus;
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

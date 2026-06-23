import type { DifficultyLevel, InterviewSessionStatus, QuestionCategory, QuestionType } from '../../../generated/prisma/client.js';

export type RuntimeQuestionDto = {
  id: string;
  title: string;
  questionText: string;
  category: QuestionCategory;
  subCategory: string | null;
  difficulty: DifficultyLevel;
  questionType: QuestionType;
  expectedAnswer: string | null;
  keywords: string[];
  tags: string[];
  order: number;
};

export type SessionRuntimeStateDto = {
  id: string;
  candidateId: string;
  templateId: string | null;
  status: InterviewSessionStatus;
  startedAt: string | null;
  completedAt: string | null;
  duration: number;
  score: string | null;
  currentQuestionOrder: number;
  totalQuestions: number;
  answeredQuestions: number;
  remainingTimeSeconds: number | null;
  progressPercentage: number;
};

export type CurrentQuestionResponseDto = {
  session: SessionRuntimeStateDto;
  question: RuntimeQuestionDto | null;
};

export type SessionProgressResponseDto = SessionRuntimeStateDto & {
  isComplete: boolean;
};

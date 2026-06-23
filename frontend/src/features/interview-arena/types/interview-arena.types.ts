import type { DifficultyLevel, QuestionCategory, QuestionType } from '@/features/questions/types/question.types';

export type InterviewSessionStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
export type ResponseStatus = 'DRAFT' | 'SUBMITTED';

export type RuntimeQuestion = {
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

export type SessionRuntimeState = {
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

export type CurrentQuestionResponse = {
  session: SessionRuntimeState;
  question: RuntimeQuestion | null;
};

export type SessionProgress = SessionRuntimeState & {
  isComplete: boolean;
};

export type CandidateResponse = {
  id: string;
  sessionId: string;
  questionId: string;
  candidateId: string;
  answerText: string;
  status: ResponseStatus;
  timeTakenSeconds: number | null;
  submittedAt: string;
  createdAt: string;
  updatedAt: string;
  question: {
    id: string;
    title: string;
    order: number | null;
  };
};

export type SaveResponsePayload = {
  questionId: string;
  answerText: string;
  status?: ResponseStatus;
  timeTakenSeconds?: number;
};

export type UpdateResponsePayload = {
  answerText?: string;
  status?: ResponseStatus;
  timeTakenSeconds?: number;
};

export type CodeRunResult = {
  status: 'idle' | 'running' | 'success' | 'error' | 'unsupported';
  output: string;
};

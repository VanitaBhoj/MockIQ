import type { EvaluationStatus } from '../../../generated/prisma/client.js';

export type EvaluateSessionDto = {
  reEvaluate?: boolean;
};

export type EvaluationComponentScoreDto = {
  name: string;
  score: number;
  maxScore: number;
  reason: string;
};

export type QuestionEvaluationDto = {
  questionId: string;
  questionTitle: string;
  order: number;
  score: number;
  maxScore: number;
  percentage: number;
  components: EvaluationComponentScoreDto[];
};

export type EvaluationDto = {
  id: string;
  sessionId: string;
  candidateId: string;
  totalScore: string | null;
  maxScore: string | null;
  percentage: string | null;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  status: EvaluationStatus;
  evaluatedAt: string | null;
  questionScores: QuestionEvaluationDto[];
  createdAt: string;
  updatedAt: string;
};

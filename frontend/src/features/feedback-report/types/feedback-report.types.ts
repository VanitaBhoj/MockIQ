import type { DifficultyLevel } from '@/features/questions/types/question.types';

export type EvaluationStatus = 'PENDING' | 'RULE_BASED_COMPLETED' | 'AI_COMPLETED' | 'AI_FAILED' | 'FINALIZED';

export type EvaluationComponentScore = {
  name: string;
  score: number;
  maxScore: number;
  reason: string;
};

export type QuestionEvaluation = {
  questionId: string;
  questionTitle: string;
  order: number;
  score: number;
  maxScore: number;
  percentage: number;
  components: EvaluationComponentScore[];
};

export type Evaluation = {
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
  questionScores: QuestionEvaluation[];
  createdAt: string;
  updatedAt: string;
};

export type QuestionFeedback = {
  questionId: string;
  questionTitle: string;
  order: number;
  score: number;
  maxScore: number;
  feedback: string;
};

export type FeedbackReport = {
  id: string;
  sessionId: string;
  evaluationId: string;
  candidateId: string;
  coachId: string | null;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  questionFeedback: QuestionFeedback[];
  coachFeedback: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CommunicationFeedbackPayload = {
  questionText: string;
  candidateAnswer: string;
  interviewType: string;
  difficultyLevel: DifficultyLevel;
  targetRole: string;
};

export type CommunicationFeedback = {
  clarityScore: number;
  structureScore: number;
  confidenceScore: number;
  concisenessScore: number;
  overallCommunicationScore: number;
  strengths: string[];
  improvementAreas: string[];
  rewrittenAnswerSuggestion: string;
  explanation: string;
  aiMetadata: {
    model: string;
    promptVersion: string;
    timestamp: string;
    confidence: number;
    correlationId: string;
    fallbackUsed: boolean;
  };
};

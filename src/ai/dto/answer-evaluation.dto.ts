export type EvaluateAnswerRequestDto = {
  responseId: string;
  reEvaluate?: boolean;
};

export type AnswerEvaluationCriteriaScoresDto = {
  relevance: number;
  technicalAccuracy: number;
  completeness: number;
  communicationQuality: number;
  problemSolving: number;
  structure: number;
};

export type AnswerEvaluationResponseDto = {
  id: string;
  responseId: string;
  sessionId: string;
  questionId: string;
  candidateId: string;
  score: number;
  deterministicScore: number;
  aiScore: number | null;
  confidence: number | null;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  explanation: string;
  criteriaScores: AnswerEvaluationCriteriaScoresDto | null;
  fallbackUsed: boolean;
  aiCorrelationId: string | null;
  evaluatedAt: string;
};

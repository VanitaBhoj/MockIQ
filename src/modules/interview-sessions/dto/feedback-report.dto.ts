export type QuestionFeedbackDto = {
  questionId: string;
  questionTitle: string;
  order: number;
  score: number;
  maxScore: number;
  feedback: string;
};

export type FeedbackReportDto = {
  id: string;
  sessionId: string;
  evaluationId: string;
  candidateId: string;
  coachId: string | null;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  questionFeedback: QuestionFeedbackDto[];
  coachFeedback: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

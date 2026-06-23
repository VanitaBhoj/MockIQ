export type CommunicationFeedbackRequestDto = {
  questionText: string;
  candidateAnswer: string;
  interviewType: string;
  difficultyLevel: string;
  targetRole: string;
};

export type CommunicationFeedbackScoresDto = {
  clarityScore: number;
  structureScore: number;
  confidenceScore: number;
  concisenessScore: number;
  overallCommunicationScore: number;
};

export type CommunicationFeedbackResponseDto = CommunicationFeedbackScoresDto & {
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

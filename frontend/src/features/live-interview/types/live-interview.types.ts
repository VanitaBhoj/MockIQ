export type LiveInterviewStatus = 'INCOMPLETE' | 'COMPLETED';
export type LiveQuestionDifficulty = 'EASY' | 'MEDIUM' | 'HARD';

export type LiveInterviewQuestion = {
  id: string;
  question: string;
  difficulty: LiveQuestionDifficulty;
  timeLimit: number;
  answer: string | null;
  confidenceScore: number | null;
  communicationScore: number | null;
  correctnessScore: number | null;
  finalScore: number | null;
  feedback: string | null;
  createdAt: string;
  updatedAt: string;
};

export type LiveInterview = {
  id: string;
  role: string;
  experience: string;
  mode: string;
  status: LiveInterviewStatus;
  finalScore: number;
  createdAt: string;
  updatedAt: string;
  questions: LiveInterviewQuestion[];
};

export type QuestionPerformance = {
  questionId: string;
  answer: string;
  confidenceScore: number;
  communicationScore: number;
  correctnessScore: number;
  finalScore: number;
  feedback: string;
};

export type SubmitAnswerResult = {
  questionPerformance: QuestionPerformance;
  interviewFinalScore: number;
  status: LiveInterviewStatus;
};

export type GenerateLiveInterviewPayload = {
  role: string;
  experience: string;
  mode: 'HR' | 'TECH';
  resumeText: string;
};

export type GenerateLiveInterviewResult = {
  interviewId: string;
  questions: Array<{
    id: string;
    question: string;
    difficulty: LiveQuestionDifficulty;
    timeLimit: number;
  }>;
};

export type InterviewHistoryItem = {
  id: string; role: string; experience: string; mode: string;
  status: LiveInterviewStatus; finalScore: number;
  answeredQuestions: number; totalQuestions: number;
  createdAt: string; updatedAt: string;
  candidate: { id: string; fullName: string; email: string };
};

import type { DifficultyLevel, InterviewMode, InterviewStatus } from '../../generated/prisma/client.js';

export type GenerateInterviewQuestionsRequest = {
  role: string;
  experience: string;
  mode: InterviewMode;
  resumeText: string;
};

export type InterviewResumeContext = {
  role: string;
  experience: string;
  projects: Array<{
    name: string;
    description: string;
    techStack: string[];
  }>;
  skills: string[];
};

export type GeneratedQuestionInput = {
  question: string;
  difficulty: DifficultyLevel;
  timeLimit: number;
};

export type GenerateInterviewQuestionsResponse = {
  interviewId: string;
  questions: Array<{
    id: string;
    question: string;
    difficulty: DifficultyLevel;
    timeLimit: number;
  }>;
};

export type SubmitAnswerRequest = {
  answer: string;
};

export type AnswerEvaluation = {
  confidence: number;
  communication: number;
  correctness: number;
  finalScore: number;
  feedback: string;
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

export type SubmitAnswerResponse = {
  questionPerformance: QuestionPerformance;
  interviewFinalScore: number;
  status: InterviewStatus;
};

export type InterviewResultResponse = {
  id: string;
  role: string;
  experience: string;
  mode: InterviewMode;
  status: InterviewStatus;
  finalScore: number;
  createdAt: string;
  updatedAt: string;
  questions: Array<{
    id: string;
    question: string;
    difficulty: DifficultyLevel;
    timeLimit: number;
    answer: string | null;
    confidenceScore: number | null;
    communicationScore: number | null;
    correctnessScore: number | null;
    finalScore: number | null;
    feedback: string | null;
    createdAt: string;
    updatedAt: string;
  }>;
};

export type InterviewHistoryItem = {
  id: string;
  role: string;
  experience: string;
  mode: InterviewMode;
  status: InterviewStatus;
  finalScore: number;
  answeredQuestions: number;
  totalQuestions: number;
  createdAt: string;
  updatedAt: string;
  candidate: {
    id: string;
    fullName: string;
    email: string;
  };
};

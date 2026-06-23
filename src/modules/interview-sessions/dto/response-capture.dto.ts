import type { ResponseStatus } from '../../../generated/prisma/client.js';

export type CreateResponseDto = {
  questionId: string;
  answerText: string;
  status?: ResponseStatus;
  timeTakenSeconds?: number;
};

export type UpdateResponseDto = {
  answerText?: string;
  status?: ResponseStatus;
  timeTakenSeconds?: number;
};

export type ResponseDto = {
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

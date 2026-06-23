import { apiClient, unwrapApiResponse } from '@/services/api-client';
import type { LiveInterview, SubmitAnswerResult } from '@/features/live-interview/types/live-interview.types';

export const liveInterviewService = {
  getInterview: (interviewId: string) =>
    unwrapApiResponse<LiveInterview>(apiClient.get(`/interviews/${interviewId}`)),
  submitAnswer: (interviewId: string, questionId: string, answer: string) =>
    unwrapApiResponse<SubmitAnswerResult>(
      apiClient.post(`/interviews/${interviewId}/questions/${questionId}/submit-answer`, { answer }),
    ),
};

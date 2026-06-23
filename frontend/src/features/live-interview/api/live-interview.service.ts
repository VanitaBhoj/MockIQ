import { apiClient, unwrapApiResponse } from '@/services/api-client';
import type { GenerateLiveInterviewPayload, GenerateLiveInterviewResult, InterviewHistoryItem, LiveInterview, SubmitAnswerResult } from '@/features/live-interview/types/live-interview.types';

export const liveInterviewService = {
  listHistory: () => unwrapApiResponse<InterviewHistoryItem[]>(apiClient.get('/interviews')),
  generateInterview: (payload: GenerateLiveInterviewPayload) =>
    unwrapApiResponse<GenerateLiveInterviewResult>(
      apiClient.post('/interviews/generate-questions', payload, {
        // This endpoint performs resume-context extraction and question generation
        // as two sequential AI operations. Keep the shared client timeout strict for
        // normal requests, but allow this long-running workflow to finish.
        timeout: 150_000,
      }),
    ),
  getInterview: (interviewId: string) =>
    unwrapApiResponse<LiveInterview>(apiClient.get(`/interviews/${interviewId}`)),
  submitAnswer: (interviewId: string, questionId: string, answer: string) =>
    unwrapApiResponse<SubmitAnswerResult>(
      apiClient.post(`/interviews/${interviewId}/questions/${questionId}/submit-answer`, { answer }),
    ),
};

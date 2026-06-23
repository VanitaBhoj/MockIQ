import { apiClient, unwrapApiResponse } from '@/services/api-client';

export type InterviewSessionPayload = Record<string, unknown>;

export const interviewService = {
  getSession: (sessionId: string) => unwrapApiResponse<InterviewSessionPayload>(apiClient.get(`/interview-sessions/${sessionId}`)),
};

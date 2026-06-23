import { apiClient, unwrapApiResponse } from '@/services/api-client';

export type ReportPayload = Record<string, unknown>;

export const reportService = {
  getReport: (sessionId: string) => unwrapApiResponse<ReportPayload>(apiClient.get(`/interview-sessions/${sessionId}/feedback-report`)),
};

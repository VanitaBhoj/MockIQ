import { apiClient, unwrapApiResponse } from '@/services/api-client';
import type {
  CommunicationFeedback,
  CommunicationFeedbackPayload,
  Evaluation,
  FeedbackReport,
} from '@/features/feedback-report/types/feedback-report.types';
import type { ScoreTrend } from '@/features/dashboard/types/dashboard.types';

const sessionPath = (sessionId: string) => `/interview-sessions/${sessionId}`;

export const feedbackReportService = {
  getEvaluation: (sessionId: string) =>
    unwrapApiResponse<Evaluation>(apiClient.get(`${sessionPath(sessionId)}/evaluation`)),
  generateEvaluation: (sessionId: string) =>
    unwrapApiResponse<Evaluation>(apiClient.post(`${sessionPath(sessionId)}/evaluate`, { reEvaluate: false })),
  getReport: (sessionId: string) =>
    unwrapApiResponse<FeedbackReport>(apiClient.get(`${sessionPath(sessionId)}/feedback-report`)),
  generateReport: (sessionId: string) =>
    unwrapApiResponse<FeedbackReport>(apiClient.post(`${sessionPath(sessionId)}/feedback-report`)),
  generateCommunicationFeedback: (payload: CommunicationFeedbackPayload) =>
    unwrapApiResponse<CommunicationFeedback>(apiClient.post('/ai/communication-feedback', payload)),
  getScoreTrend: () => unwrapApiResponse<ScoreTrend>(apiClient.get('/analytics/score-trend')),
};

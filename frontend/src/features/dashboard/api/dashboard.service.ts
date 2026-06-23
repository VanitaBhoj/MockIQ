import { apiClient, unwrapApiResponse } from '@/services/api-client';
import type {
  CandidateDashboard,
  InterviewTrend,
  PracticeProgress,
  ScoreTrend,
} from '@/features/dashboard/types/dashboard.types';

export const dashboardService = {
  getCandidateDashboard: () => unwrapApiResponse<CandidateDashboard>(apiClient.get('/dashboard/candidate')),
  getScoreTrend: () => unwrapApiResponse<ScoreTrend>(apiClient.get('/analytics/score-trend')),
  getInterviewTrend: () => unwrapApiResponse<InterviewTrend>(apiClient.get('/analytics/interview-trend')),
  getPracticeProgress: () => unwrapApiResponse<PracticeProgress>(apiClient.get('/analytics/practice-progress')),
};

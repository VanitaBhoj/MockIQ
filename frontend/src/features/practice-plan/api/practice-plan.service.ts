import { apiClient, unwrapApiResponse } from '@/services/api-client';
import type {
  AIPracticePlanResponse,
  PracticePlan,
  PracticeTask,
  ScoreTrend,
  UpdatePracticeTaskPayload,
} from '@/features/practice-plan/types/practice-plan.types';

export const practicePlanService = {
  getPracticePlan: () => unwrapApiResponse<PracticePlan>(apiClient.get('/practice-plan')),
  updateTask: (taskId: string, payload: UpdatePracticeTaskPayload) =>
    unwrapApiResponse<PracticeTask>(apiClient.patch(`/practice-plan/${taskId}`, payload)),
  generateAIPracticePlan: (sessionId: string, regenerate = false) =>
    unwrapApiResponse<AIPracticePlanResponse>(apiClient.post(`/ai/practice-plan/${sessionId}`, { regenerate })),
  getScoreTrend: () => unwrapApiResponse<ScoreTrend>(apiClient.get('/analytics/score-trend')),
};

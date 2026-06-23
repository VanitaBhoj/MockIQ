import { apiClient, unwrapApiResponse } from '@/services/api-client';

export type PracticePlanPayload = Record<string, unknown>;

export const practicePlanService = {
  getPracticePlan: () => unwrapApiResponse<PracticePlanPayload>(apiClient.get('/practice-plan')),
};

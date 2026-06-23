import { apiClient, unwrapApiResponse } from '@/services/api-client';

export type CandidateProfilePayload = Record<string, unknown>;

export const profileService = {
  getProfile: () => unwrapApiResponse<CandidateProfilePayload>(apiClient.get('/profile')),
};

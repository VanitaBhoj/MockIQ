import { apiClient, unwrapApiResponse } from '@/services/api-client';
import type { Profile, UpdateProfilePayload } from '@/features/profile/types/profile.types';

export const profileService = {
  getProfile: () => unwrapApiResponse<Profile>(apiClient.get('/profile')),
  updateProfile: (payload: UpdateProfilePayload) => unwrapApiResponse<Profile>(apiClient.patch('/profile', payload)),
};

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { showToast } from '@/components/feedback/toast';
import { normalizeApiError } from '@/services/api-client';
import { profileService } from '@/features/profile/api/profile.service';
import type { UpdateProfilePayload } from '@/features/profile/types/profile.types';

export const profileQueryKeys = {
  root: ['profile'] as const,
};

export function useProfileQuery() {
  return useQuery({
    queryKey: profileQueryKeys.root,
    queryFn: profileService.getProfile,
  });
}

export function useUpdateProfileMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) => profileService.updateProfile(payload),
    onSuccess: (profile) => {
      queryClient.setQueryData(profileQueryKeys.root, profile);
      showToast.success('Profile updated.');
    },
    onError: (error) => {
      showToast.error(normalizeApiError(error).message);
    },
  });
}

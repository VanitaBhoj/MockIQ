import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { showToast } from '@/components/feedback/toast';
import { normalizeApiError } from '@/services/api-client';
import { placementContentService } from '@/features/placement-content/api/placement-content.service';
import type { PlacementContentPayload } from '@/features/placement-content/types/placement-content.types';

const keys = {
  all: ['placement-content'] as const,
  admin: ['placement-content', 'admin'] as const,
  users: ['placement-content', 'users'] as const,
};

export const useAdminPlacementContentQuery = () =>
  useQuery({ queryKey: keys.admin, queryFn: placementContentService.listForAdmin });

export const usePlacementContentQuery = () =>
  useQuery({ queryKey: keys.users, queryFn: placementContentService.listForUsers });

const mutationError = (error: unknown) => showToast.error(normalizeApiError(error).message);

export function useCreatePlacementContentMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: placementContentService.create,
    onSuccess: () => {
      client.invalidateQueries({ queryKey: keys.all });
      showToast.success('Content published.');
    },
    onError: mutationError,
  });
}

export function useUploadPlacementPdfMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: placementContentService.uploadPdf,
    onSuccess: () => {
      client.invalidateQueries({ queryKey: keys.all });
      showToast.success('PDF uploaded and published.');
    },
    onError: mutationError,
  });
}

export function useUpdatePlacementContentMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ contentId, payload }: { contentId: string; payload: PlacementContentPayload }) =>
      placementContentService.update(contentId, payload),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: keys.all });
      showToast.success('Content updated.');
    },
    onError: mutationError,
  });
}

export function useDeletePlacementContentMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: placementContentService.delete,
    onSuccess: () => {
      client.invalidateQueries({ queryKey: keys.all });
      showToast.success('Content deleted.');
    },
    onError: mutationError,
  });
}

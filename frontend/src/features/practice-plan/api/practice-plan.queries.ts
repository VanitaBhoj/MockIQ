import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { showToast } from '@/components/feedback/toast';
import { practicePlanService } from '@/features/practice-plan/api/practice-plan.service';
import type { UpdatePracticeTaskPayload } from '@/features/practice-plan/types/practice-plan.types';
import { normalizeApiError } from '@/services/api-client';

export const practicePlanQueryKeys = {
  plan: ['practice-plan'] as const,
  scoreTrend: ['practice-plan', 'latest-evaluated-session'] as const,
};

export function usePracticePlanQuery() {
  return useQuery({
    queryKey: practicePlanQueryKeys.plan,
    queryFn: practicePlanService.getPracticePlan,
  });
}

export function useLatestEvaluatedSessionQuery() {
  return useQuery({
    queryKey: practicePlanQueryKeys.scoreTrend,
    queryFn: practicePlanService.getScoreTrend,
  });
}

export function useUpdatePracticeTaskMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ taskId, payload }: { taskId: string; payload: UpdatePracticeTaskPayload }) =>
      practicePlanService.updateTask(taskId, payload),
    onSuccess: async () => {
      showToast.success('Practice task updated.');
      await queryClient.invalidateQueries({ queryKey: practicePlanQueryKeys.plan });
    },
    onError: (error) => showToast.error(normalizeApiError(error).message),
  });
}

export function useGenerateAIPracticePlanMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ sessionId, regenerate }: { sessionId: string; regenerate: boolean }) =>
      practicePlanService.generateAIPracticePlan(sessionId, regenerate),
    onSuccess: async (result) => {
      showToast.success(result.aiMetadata.fallbackUsed ? 'Deterministic practice tasks generated.' : 'AI practice plan generated.');
      await queryClient.invalidateQueries({ queryKey: practicePlanQueryKeys.plan });
    },
    onError: (error) => showToast.error(normalizeApiError(error).message),
  });
}

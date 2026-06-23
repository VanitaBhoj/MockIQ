import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { showToast } from '@/components/feedback/toast';
import { feedbackReportService } from '@/features/feedback-report/api/feedback-report.service';
import type { CommunicationFeedbackPayload } from '@/features/feedback-report/types/feedback-report.types';
import { normalizeApiError } from '@/services/api-client';

export const feedbackReportQueryKeys = {
  evaluation: (sessionId: string) => ['feedback-report', sessionId, 'evaluation'] as const,
  report: (sessionId: string) => ['feedback-report', sessionId, 'report'] as const,
  latestEvaluatedSession: ['feedback-report', 'latest-evaluated-session'] as const,
};

export function useLatestEvaluatedSessionQuery(enabled: boolean) {
  return useQuery({
    queryKey: feedbackReportQueryKeys.latestEvaluatedSession,
    queryFn: feedbackReportService.getScoreTrend,
    enabled,
  });
}

export function useEvaluationQuery(sessionId: string, enabled = true) {
  return useQuery({
    queryKey: feedbackReportQueryKeys.evaluation(sessionId),
    queryFn: () => feedbackReportService.getEvaluation(sessionId),
    enabled,
    retry: false,
  });
}

export function useFeedbackReportQuery(sessionId: string, enabled = true) {
  return useQuery({
    queryKey: feedbackReportQueryKeys.report(sessionId),
    queryFn: () => feedbackReportService.getReport(sessionId),
    enabled,
    retry: false,
  });
}

export function useGenerateEvaluationMutation(sessionId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => feedbackReportService.generateEvaluation(sessionId),
    onSuccess: async () => {
      showToast.success('Evaluation generated.');
      await queryClient.invalidateQueries({ queryKey: feedbackReportQueryKeys.evaluation(sessionId) });
      await queryClient.invalidateQueries({ queryKey: feedbackReportQueryKeys.report(sessionId) });
    },
    onError: (error) => showToast.error(normalizeApiError(error).message),
  });
}

export function useGenerateFeedbackReportMutation(sessionId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => feedbackReportService.generateReport(sessionId),
    onSuccess: async () => {
      showToast.success('Feedback report generated.');
      await queryClient.invalidateQueries({ queryKey: feedbackReportQueryKeys.report(sessionId) });
    },
    onError: (error) => showToast.error(normalizeApiError(error).message),
  });
}

export function useCommunicationFeedbackMutation() {
  return useMutation({
    mutationFn: (payload: CommunicationFeedbackPayload) => feedbackReportService.generateCommunicationFeedback(payload),
  });
}

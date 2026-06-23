import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { liveInterviewService } from '@/features/live-interview/api/live-interview.service';
import type { GenerateLiveInterviewPayload } from '@/features/live-interview/types/live-interview.types';

export const liveInterviewKey = (interviewId: string) => ['live-interview', interviewId] as const;
export const liveInterviewHistoryKey = ['live-interview-history'] as const;

export function useInterviewHistoryQuery() {
  return useQuery({ queryKey: liveInterviewHistoryKey, queryFn: liveInterviewService.listHistory });
}

export function useGenerateLiveInterview() {
  return useMutation({
    mutationFn: (payload: GenerateLiveInterviewPayload) => liveInterviewService.generateInterview(payload),
  });
}

export function useLiveInterviewQuery(interviewId: string) {
  return useQuery({
    queryKey: liveInterviewKey(interviewId),
    queryFn: () => liveInterviewService.getInterview(interviewId),
  });
}

export function useSubmitLiveAnswer(interviewId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ questionId, answer }: { questionId: string; answer: string }) =>
      liveInterviewService.submitAnswer(interviewId, questionId, answer),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: liveInterviewKey(interviewId) }),
        queryClient.invalidateQueries({ queryKey: liveInterviewHistoryKey }),
        queryClient.invalidateQueries({ queryKey: ['dashboard', 'candidate'] }),
      ]);
    },
  });
}

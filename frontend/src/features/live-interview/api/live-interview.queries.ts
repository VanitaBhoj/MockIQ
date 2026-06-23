import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { liveInterviewService } from '@/features/live-interview/api/live-interview.service';

export const liveInterviewKey = (interviewId: string) => ['live-interview', interviewId] as const;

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
      await queryClient.invalidateQueries({ queryKey: liveInterviewKey(interviewId) });
    },
  });
}

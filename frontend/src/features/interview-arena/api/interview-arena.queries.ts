import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { interviewArenaService } from '@/features/interview-arena/api/interview-arena.service';
import type {
  SaveResponsePayload,
  UpdateResponsePayload,
} from '@/features/interview-arena/types/interview-arena.types';

export const interviewArenaQueryKeys = {
  progress: (sessionId: string) => ['interview-arena', sessionId, 'progress'] as const,
  currentQuestion: (sessionId: string) => ['interview-arena', sessionId, 'current-question'] as const,
  responses: (sessionId: string) => ['interview-arena', sessionId, 'responses'] as const,
};

export function useSessionProgressQuery(sessionId: string) {
  return useQuery({
    queryKey: interviewArenaQueryKeys.progress(sessionId),
    queryFn: () => interviewArenaService.getProgress(sessionId),
    refetchInterval: (query) => (query.state.data?.status === 'IN_PROGRESS' ? 30_000 : false),
  });
}

export function useCurrentQuestionQuery(sessionId: string, enabled: boolean) {
  return useQuery({
    queryKey: interviewArenaQueryKeys.currentQuestion(sessionId),
    queryFn: () => interviewArenaService.getCurrentQuestion(sessionId),
    enabled,
    retry: false,
  });
}

export function useSessionResponsesQuery(sessionId: string, enabled: boolean) {
  return useQuery({
    queryKey: interviewArenaQueryKeys.responses(sessionId),
    queryFn: () => interviewArenaService.listResponses(sessionId),
    enabled,
  });
}

export function useInterviewArenaMutations(sessionId: string) {
  const queryClient = useQueryClient();

  const invalidateSession = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: interviewArenaQueryKeys.progress(sessionId) }),
      queryClient.invalidateQueries({ queryKey: interviewArenaQueryKeys.currentQuestion(sessionId) }),
      queryClient.invalidateQueries({ queryKey: interviewArenaQueryKeys.responses(sessionId) }),
    ]);
  };

  return {
    startSession: useMutation({
      mutationFn: () => interviewArenaService.startSession(sessionId),
      onSuccess: invalidateSession,
    }),
    createResponse: useMutation({
      mutationFn: (payload: SaveResponsePayload) => interviewArenaService.createResponse(sessionId, payload),
      onSuccess: invalidateSession,
    }),
    updateResponse: useMutation({
      mutationFn: ({ responseId, payload }: { responseId: string; payload: UpdateResponsePayload }) =>
        interviewArenaService.updateResponse(sessionId, responseId, payload),
      onSuccess: invalidateSession,
    }),
    moveNext: useMutation({
      mutationFn: () => interviewArenaService.moveNext(sessionId),
      onSuccess: invalidateSession,
    }),
    completeSession: useMutation({
      mutationFn: () => interviewArenaService.completeSession(sessionId),
      onSuccess: invalidateSession,
    }),
  };
}

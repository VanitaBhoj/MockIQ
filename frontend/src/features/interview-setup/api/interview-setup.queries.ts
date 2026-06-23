import { useMutation, useQuery } from '@tanstack/react-query';
import { interviewSetupService } from '@/features/interview-setup/api/interview-setup.service';
import type {
  AdaptiveQuestionPayload,
  SetupInterviewSessionPayload,
} from '@/features/interview-setup/types/interview-setup.types';

export const interviewSetupQueryKeys = {
  templates: ['interview-setup', 'templates'] as const,
  questionAvailability: ['interview-setup', 'question-availability'] as const,
};

export function useInterviewTemplatesQuery() {
  return useQuery({
    queryKey: interviewSetupQueryKeys.templates,
    queryFn: interviewSetupService.listTemplates,
  });
}

export function useQuestionBankAvailabilityQuery() {
  return useQuery({
    queryKey: interviewSetupQueryKeys.questionAvailability,
    queryFn: interviewSetupService.listQuestionBankAvailability,
  });
}

export function useCreateInterviewSessionMutation() {
  return useMutation({
    mutationFn: (payload: SetupInterviewSessionPayload) => interviewSetupService.createSession(payload),
  });
}

export function useGenerateAdaptiveQuestionsMutation() {
  return useMutation({
    mutationFn: (payload: AdaptiveQuestionPayload) => interviewSetupService.generateAdaptiveQuestions(payload),
  });
}

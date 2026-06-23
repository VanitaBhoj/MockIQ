import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { showToast } from '@/components/feedback/toast';
import { normalizeApiError } from '@/services/api-client';
import { questionService } from '@/features/questions/api/question.service';
import type {
  CreateQuestionPayload,
  QuestionListFilters,
  UpdateQuestionPayload,
} from '@/features/questions/types/question.types';

export const questionQueryKeys = {
  all: ['questions'] as const,
  list: (filters: QuestionListFilters) => ['questions', 'list', filters] as const,
  detail: (questionId: string) => ['questions', 'detail', questionId] as const,
};

export function useQuestionsQuery(filters: QuestionListFilters) {
  return useQuery({
    queryKey: questionQueryKeys.list(filters),
    queryFn: () => questionService.listQuestions(filters),
  });
}

export function useQuestionQuery(questionId: string | undefined) {
  return useQuery({
    queryKey: questionQueryKeys.detail(questionId ?? ''),
    queryFn: () => questionService.getQuestion(questionId as string),
    enabled: Boolean(questionId),
  });
}

export function useCreateQuestionMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateQuestionPayload) => questionService.createQuestion(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: questionQueryKeys.all });
      showToast.success('Question created.');
    },
    onError: (error) => {
      showToast.error(normalizeApiError(error).message);
    },
  });
}

export function useUpdateQuestionMutation(questionId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateQuestionPayload) => questionService.updateQuestion(questionId, payload),
    onSuccess: (question) => {
      queryClient.setQueryData(questionQueryKeys.detail(question.id), question);
      queryClient.invalidateQueries({ queryKey: questionQueryKeys.all });
      showToast.success('Question updated.');
    },
    onError: (error) => {
      showToast.error(normalizeApiError(error).message);
    },
  });
}

export function useDeleteQuestionMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (questionId: string) => questionService.deleteQuestion(questionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: questionQueryKeys.all });
      showToast.success('Question archived.');
    },
    onError: (error) => {
      showToast.error(normalizeApiError(error).message);
    },
  });
}

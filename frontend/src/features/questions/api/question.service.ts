import { apiClient, unwrapApiResponse } from '@/services/api-client';
import type { ApiResponse } from '@/types/api';
import type {
  CreateQuestionPayload,
  Question,
  QuestionListFilters,
  QuestionListResult,
  UpdateQuestionPayload,
} from '@/features/questions/types/question.types';

const cleanParams = (filters: QuestionListFilters) =>
  Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value !== undefined && value !== null && value !== ''),
  );

export const questionService = {
  async listQuestions(filters: QuestionListFilters): Promise<QuestionListResult> {
    const response = await apiClient.get<ApiResponse<Question[]>>('/questions', {
      params: cleanParams(filters),
    });

    if (response.data.error) {
      throw new Error(response.data.error.message);
    }

    return {
      items: response.data.data,
      pagination: response.data.meta.pagination as QuestionListResult['pagination'],
    };
  },
  getQuestion: (questionId: string) => unwrapApiResponse<Question>(apiClient.get(`/questions/${questionId}`)),
  createQuestion: (payload: CreateQuestionPayload) => unwrapApiResponse<Question>(apiClient.post('/questions', payload)),
  updateQuestion: (questionId: string, payload: UpdateQuestionPayload) =>
    unwrapApiResponse<Question>(apiClient.patch(`/questions/${questionId}`, payload)),
  deleteQuestion: (questionId: string) => unwrapApiResponse<Question>(apiClient.delete(`/questions/${questionId}`)),
};

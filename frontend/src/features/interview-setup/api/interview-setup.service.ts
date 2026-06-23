import { apiClient, unwrapApiResponse } from '@/services/api-client';
import type { ApiResponse } from '@/types/api';
import type {
  AdaptiveQuestionPayload,
  AdaptiveQuestionResponse,
  InterviewSessionSetupResponse,
  InterviewTemplate,
  InterviewTemplateListResult,
  SetupInterviewSessionPayload,
} from '@/features/interview-setup/types/interview-setup.types';
import type { QuestionListResult } from '@/features/questions/types/question.types';

export const interviewSetupService = {
  async listTemplates(): Promise<InterviewTemplateListResult> {
    const response = await apiClient.get<ApiResponse<InterviewTemplate[]>>('/interview-templates', {
      params: { status: 'PUBLISHED', limit: 100 },
    });

    if (response.data.error) {
      throw new Error(response.data.error.message);
    }

    return {
      items: response.data.data,
      pagination: response.data.meta.pagination as InterviewTemplateListResult['pagination'],
    };
  },
  async listQuestionBankAvailability(): Promise<QuestionListResult | null> {
    try {
      const response = await apiClient.get<ApiResponse<QuestionListResult['items']>>('/questions', {
        params: { limit: 1, status: 'ACTIVE' },
      });

      if (response.data.error) {
        return null;
      }

      return {
        items: response.data.data,
        pagination: response.data.meta.pagination as QuestionListResult['pagination'],
      };
    } catch {
      return null;
    }
  },
  createSession: (payload: SetupInterviewSessionPayload) =>
    unwrapApiResponse<InterviewSessionSetupResponse>(apiClient.post('/interview-session/setup', payload)),
  generateAdaptiveQuestions: (payload: AdaptiveQuestionPayload) =>
    unwrapApiResponse<AdaptiveQuestionResponse>(apiClient.post('/ai/generate-questions', payload)),
};

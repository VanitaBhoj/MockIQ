import { apiClient, unwrapApiResponse } from '@/services/api-client';
import type { ApiResponse } from '@/types/api';
import type {
  InterviewSessionSetupResponse,
  InterviewTemplate,
  InterviewTemplateListResult,
  SetupInterviewSessionPayload,
} from '@/features/interview-setup/types/interview-setup.types';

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
  createSession: (payload: SetupInterviewSessionPayload) =>
    unwrapApiResponse<InterviewSessionSetupResponse>(apiClient.post('/interview-session/setup', payload)),
};

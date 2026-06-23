import { apiClient, unwrapApiResponse } from '@/services/api-client';
import type { ResumeInterviewAnalysis, ResumeUploadResult } from '@/features/adaptive-interview/types/resume-analysis.types';

export const resumeAnalysisService = {
  analyze(file: File, resumeText?: string) {
    const body = new FormData();
    body.append('resume', file);
    if (resumeText) body.append('resumeText', resumeText);

    return unwrapApiResponse<ResumeUploadResult>(apiClient.post('/resume/upload', body));
  },
  async analyzeText(resumeText: string): Promise<ResumeInterviewAnalysis> {
    const response = await apiClient.post<{ success: boolean; data: ResumeInterviewAnalysis }>('/resume/analyze', { resumeText });
    if (!response.data.success) throw new Error('Resume analysis failed.');
    return response.data.data;
  },
};

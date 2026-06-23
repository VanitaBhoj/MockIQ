import { useMutation } from '@tanstack/react-query';
import { resumeAnalysisService } from '@/features/adaptive-interview/api/resume-analysis.service';

export function useAnalyzeResumeMutation() {
  return useMutation({
    mutationFn: ({ file, resumeText }: { file: File; resumeText?: string }) =>
      resumeAnalysisService.analyze(file, resumeText),
  });
}

export function useAnalyzeResumeTextMutation() {
  return useMutation({
    mutationFn: (resumeText: string) => resumeAnalysisService.analyzeText(resumeText),
  });
}

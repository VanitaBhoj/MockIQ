import { useQueries, useQuery } from '@tanstack/react-query';
import { dashboardService } from '@/features/dashboard/api/dashboard.service';

export const dashboardQueryKeys = {
  candidate: ['dashboard', 'candidate'] as const,
  scoreTrend: ['dashboard', 'score-trend'] as const,
  interviewTrend: ['dashboard', 'interview-trend'] as const,
  practiceProgress: ['dashboard', 'practice-progress'] as const,
};

export function useCandidateDashboardQuery() {
  return useQuery({
    queryKey: dashboardQueryKeys.candidate,
    queryFn: dashboardService.getCandidateDashboard,
  });
}

export function useDashboardAnalyticsQueries() {
  return useQueries({
    queries: [
      {
        queryKey: dashboardQueryKeys.scoreTrend,
        queryFn: dashboardService.getScoreTrend,
      },
      {
        queryKey: dashboardQueryKeys.interviewTrend,
        queryFn: dashboardService.getInterviewTrend,
      },
      {
        queryKey: dashboardQueryKeys.practiceProgress,
        queryFn: dashboardService.getPracticeProgress,
      },
    ],
  });
}

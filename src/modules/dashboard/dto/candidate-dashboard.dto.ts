import type { PaginationMeta } from '../../../database/pagination.js';

export type CandidateDashboardOverviewDto = {
  totalInterviews: number;
  completedInterviews: number;
  activeInterviews: number;
};

export type CandidateDashboardPerformanceDto = {
  averageScore: number | null;
  bestScore: number | null;
  latestScore: number | null;
  improvementPercentage: number;
};

export type CandidateDashboardPracticeDto = {
  pendingTasks: number;
  completedTasks: number;
};

export type CandidateDashboardActivityDto = {
  type: 'INTERVIEW_SESSION' | 'EVALUATION' | 'FEEDBACK_REPORT' | 'PRACTICE_TASK';
  entityId: string;
  title: string;
  description: string;
  occurredAt: string;
};

export type CandidateDashboardDto = {
  overview: CandidateDashboardOverviewDto;
  performance: CandidateDashboardPerformanceDto;
  practice: CandidateDashboardPracticeDto;
  recentActivity: CandidateDashboardActivityDto[];
  pagination: PaginationMeta;
};

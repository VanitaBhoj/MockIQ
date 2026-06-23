export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type CandidateDashboardOverview = {
  totalInterviews: number;
  completedInterviews: number;
  activeInterviews: number;
};

export type CandidateDashboardPerformance = {
  averageScore: number | null;
  bestScore: number | null;
  latestScore: number | null;
  improvementPercentage: number;
};

export type CandidateDashboardPractice = {
  pendingTasks: number;
  completedTasks: number;
};

export type CandidateDashboardActivity = {
  type: 'INTERVIEW_SESSION' | 'EVALUATION' | 'FEEDBACK_REPORT' | 'PRACTICE_TASK';
  entityId: string;
  title: string;
  description: string;
  occurredAt: string;
};

export type CandidateDashboard = {
  overview: CandidateDashboardOverview;
  performance: CandidateDashboardPerformance;
  practice: CandidateDashboardPractice;
  recentActivity: CandidateDashboardActivity[];
  pagination: PaginationMeta;
};

export type DateRange = {
  from: string | null;
  to: string | null;
};

export type ChartPoint = {
  label: string;
  value: number;
};

export type ScoreTrendPoint = ChartPoint & {
  evaluationId: string;
  sessionId: string;
  evaluatedAt: string;
};

export type ScoreTrend = {
  labels: string[];
  values: number[];
  points: ScoreTrendPoint[];
  dateRange: DateRange;
};

export type InterviewTrend = {
  labels: string[];
  values: number[];
  completedValues: number[];
  activeValues: number[];
  completionRate: number;
  dateRange: DateRange;
};

export type PracticeProgress = {
  labels: string[];
  values: number[];
  completedValues: number[];
  createdValues: number[];
  completionRate: number;
  pendingTasks: number;
  completedTasks: number;
  dateRange: DateRange;
};

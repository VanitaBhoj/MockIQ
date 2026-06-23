export type DateRangeDto = {
  from: string | null;
  to: string | null;
};

export type ChartPointDto = {
  label: string;
  value: number;
};

export type ChartSeriesDto = {
  labels: string[];
  values: number[];
};

export type ScoreTrendPointDto = ChartPointDto & {
  evaluationId: string;
  sessionId: string;
  evaluatedAt: string;
};

export type ScoreTrendDto = ChartSeriesDto & {
  points: ScoreTrendPointDto[];
  dateRange: DateRangeDto;
};

export type InterviewTrendDto = ChartSeriesDto & {
  completedValues: number[];
  activeValues: number[];
  completionRate: number;
  dateRange: DateRangeDto;
};

export type CategoryPerformanceDto = ChartSeriesDto & {
  categories: Array<{
    category: string;
    averageScore: number;
    answeredQuestions: number;
  }>;
  dateRange: DateRangeDto;
};

export type PracticeProgressDto = ChartSeriesDto & {
  completedValues: number[];
  createdValues: number[];
  completionRate: number;
  pendingTasks: number;
  completedTasks: number;
  dateRange: DateRangeDto;
};

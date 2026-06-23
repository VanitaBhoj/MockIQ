export type PracticeTaskStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'SKIPPED';
export type PracticeTaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export type PracticeTask = {
  id: string;
  candidateId: string;
  sessionId: string;
  title: string;
  description: string | null;
  category: string;
  priority: PracticeTaskPriority;
  status: PracticeTaskStatus;
  dueDate: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type PracticePlanProgress = {
  totalTasks: number;
  pendingTasks: number;
  inProgressTasks: number;
  completedTasks: number;
  progressPercentage: number;
};

export type PracticePlan = {
  progress: PracticePlanProgress;
  tasks: PracticeTask[];
};

export type UpdatePracticeTaskPayload = {
  status?: Exclude<PracticeTaskStatus, 'SKIPPED'>;
  dueDate?: string | null;
};

export type AIPracticePlanTask = {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: 'Low' | 'Medium' | 'High';
  estimatedTimeMinutes: number;
  dueInDays: number;
  reason: string;
  savedPracticeTask: {
    id: string;
    priority: PracticeTaskPriority;
    dueDate: string | null;
  };
};

export type AIPracticePlanResponse = {
  summary: string;
  tasks: AIPracticePlanTask[];
  aiMetadata: {
    model: string;
    promptVersion: string;
    timestamp: string;
    confidence: number;
    correlationId: string;
    fallbackUsed: boolean;
  };
};

export type ScoreTrendPoint = {
  label: string;
  value: number;
  evaluationId: string;
  sessionId: string;
  evaluatedAt: string;
};

export type ScoreTrend = {
  labels: string[];
  values: number[];
  points: ScoreTrendPoint[];
  dateRange: {
    from: string | null;
    to: string | null;
  };
};

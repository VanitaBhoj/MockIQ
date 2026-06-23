import type { PaginationMeta } from '@/features/dashboard/types/dashboard.types';

export type OperationalActivity = {
  type: 'EVALUATION' | 'FEEDBACK_REPORT' | 'INTERVIEW_SESSION' | 'PRACTICE_TASK' | 'QUESTION';
  entityId: string;
  title: string;
  description: string;
  occurredAt: string;
};

export type CoachDashboard = {
  overview: {
    assignedCandidates: number;
    evaluationsCompleted: number;
    pendingReviews: number;
  };
  performance: {
    averageCandidateScore: number | null;
  };
  recentActivities: OperationalActivity[];
  pagination: PaginationMeta;
};

export type AdminDashboard = {
  overview: {
    totalUsers: number;
    totalCandidates: number;
    totalSessions: number;
    totalEvaluations: number;
  };
  questionBank: {
    totalQuestions: number;
    activeQuestions: number;
    draftQuestions: number;
    archivedQuestions: number;
    byCategory: Array<{ category: string; count: number }>;
    byDifficulty: Array<{ difficulty: string; count: number }>;
  };
  platformActivity: {
    completedSessions: number;
    activeSessions: number;
    submittedResponses: number;
    feedbackReports: number;
    practiceTasks: number;
  };
};

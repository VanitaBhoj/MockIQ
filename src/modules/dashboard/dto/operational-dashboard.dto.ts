import type { PaginationMeta } from '../../../database/pagination.js';

export type OperationalActivityDto = {
  type: 'EVALUATION' | 'FEEDBACK_REPORT' | 'INTERVIEW_SESSION' | 'PRACTICE_TASK' | 'QUESTION';
  entityId: string;
  title: string;
  description: string;
  occurredAt: string;
};

export type CoachDashboardDto = {
  overview: {
    assignedCandidates: number;
    evaluationsCompleted: number;
    pendingReviews: number;
  };
  performance: {
    averageCandidateScore: number | null;
  };
  recentActivities: OperationalActivityDto[];
  pagination: PaginationMeta;
};

export type AdminDashboardDto = {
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

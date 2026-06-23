import { prisma } from '../../../database/prisma.js';
import type { Prisma } from '../../../generated/prisma/client.js';

const coachFeedbackActivitySelect = {
  id: true,
  candidateId: true,
  sessionId: true,
  summary: true,
  createdAt: true,
  candidate: {
    select: {
      fullName: true,
    },
  },
} satisfies Prisma.FeedbackReportSelect;

const coachEvaluationActivitySelect = {
  id: true,
  candidateId: true,
  sessionId: true,
  percentage: true,
  evaluatedAt: true,
  generatedAt: true,
  createdAt: true,
  candidate: {
    select: {
      fullName: true,
    },
  },
} satisfies Prisma.EvaluationSelect;

export type CoachFeedbackActivityRecord = Prisma.FeedbackReportGetPayload<{
  select: typeof coachFeedbackActivitySelect;
}>;

export type CoachEvaluationActivityRecord = Prisma.EvaluationGetPayload<{
  select: typeof coachEvaluationActivitySelect;
}>;

export type CoachDashboardMetrics = {
  assignedCandidateIds: string[];
  evaluationsCompleted: number;
  pendingReviews: number;
  averageCandidateScore: number | null;
};

export type CoachActivitySources = {
  feedbackReports: CoachFeedbackActivityRecord[];
  evaluations: CoachEvaluationActivityRecord[];
  total: number;
};

export type QuestionBankStats = {
  totalQuestions: number;
  activeQuestions: number;
  draftQuestions: number;
  archivedQuestions: number;
  byCategory: Array<{ category: string; count: number }>;
  byDifficulty: Array<{ difficulty: string; count: number }>;
};

export type AdminDashboardMetrics = {
  totalUsers: number;
  totalCandidates: number;
  totalSessions: number;
  totalEvaluations: number;
  questionBank: QuestionBankStats;
  platformActivity: {
    completedSessions: number;
    activeSessions: number;
    submittedResponses: number;
    feedbackReports: number;
    practiceTasks: number;
  };
};

const getGroupedIdCount = (count: unknown): number => {
  if (typeof count === 'object' && count !== null && 'id' in count) {
    const idCount = (count as { id?: number }).id;
    return typeof idCount === 'number' ? idCount : 0;
  }

  return 0;
};

export class OperationalDashboardRepository {
  async getCoachMetrics(coachId: string): Promise<CoachDashboardMetrics> {
    const assignedCandidates = await prisma.feedbackReport.findMany({
      where: { coachId },
      distinct: ['candidateId'],
      select: { candidateId: true },
    });
    const assignedCandidateIds = assignedCandidates.map((candidate) => candidate.candidateId);

    if (assignedCandidateIds.length === 0) {
      return {
        assignedCandidateIds,
        evaluationsCompleted: 0,
        pendingReviews: 0,
        averageCandidateScore: null,
      };
    }

    const [evaluationsCompleted, scoreAggregate, evaluatedSessions, reviewedSessions] = await prisma.$transaction([
      prisma.evaluation.count({
        where: {
          candidateId: { in: assignedCandidateIds },
          percentage: { not: null },
        },
      }),
      prisma.evaluation.aggregate({
        where: {
          candidateId: { in: assignedCandidateIds },
          percentage: { not: null },
        },
        _avg: { percentage: true },
      }),
      prisma.evaluation.findMany({
        where: {
          candidateId: { in: assignedCandidateIds },
        },
        select: { sessionId: true },
      }),
      prisma.feedbackReport.findMany({
        where: {
          coachId,
          candidateId: { in: assignedCandidateIds },
        },
        distinct: ['sessionId'],
        select: { sessionId: true },
      }),
    ]);
    const reviewedSessionIds = new Set(reviewedSessions.map((report) => report.sessionId));
    const pendingReviews = evaluatedSessions.filter((evaluation) => !reviewedSessionIds.has(evaluation.sessionId)).length;

    return {
      assignedCandidateIds,
      evaluationsCompleted,
      pendingReviews,
      averageCandidateScore: scoreAggregate._avg.percentage === null ? null : Number(scoreAggregate._avg.percentage),
    };
  }

  async getCoachActivitySources(coachId: string, candidateIds: string[], take: number): Promise<CoachActivitySources> {
    if (candidateIds.length === 0) {
      return { feedbackReports: [], evaluations: [], total: 0 };
    }

    const [feedbackReports, evaluations, feedbackCount, evaluationCount] = await prisma.$transaction([
      prisma.feedbackReport.findMany({
        where: { coachId },
        orderBy: { createdAt: 'desc' },
        take,
        select: coachFeedbackActivitySelect,
      }),
      prisma.evaluation.findMany({
        where: {
          candidateId: { in: candidateIds },
        },
        orderBy: [{ evaluatedAt: 'desc' }, { generatedAt: 'desc' }, { createdAt: 'desc' }],
        take,
        select: coachEvaluationActivitySelect,
      }),
      prisma.feedbackReport.count({ where: { coachId } }),
      prisma.evaluation.count({ where: { candidateId: { in: candidateIds } } }),
    ]);

    return {
      feedbackReports,
      evaluations,
      total: feedbackCount + evaluationCount,
    };
  }

  async getAdminMetrics(): Promise<AdminDashboardMetrics> {
    const [
      totalUsers,
      totalCandidates,
      totalSessions,
      totalEvaluations,
      totalQuestions,
      activeQuestions,
      draftQuestions,
      archivedQuestions,
      questionsByCategory,
      questionsByDifficulty,
      completedSessions,
      activeSessions,
      submittedResponses,
      feedbackReports,
      practiceTasks,
      adaptiveInterviews,
      completedAdaptiveInterviews,
      activeAdaptiveInterviews,
      adaptiveAnswers,
    ] = await prisma.$transaction([
      prisma.user.count({ where: { deletedAt: null } }),
      prisma.user.count({ where: { role: 'CANDIDATE', deletedAt: null } }),
      prisma.interviewSession.count(),
      prisma.evaluation.count(),
      prisma.question.count({ where: { deletedAt: null } }),
      prisma.question.count({ where: { status: 'ACTIVE', deletedAt: null } }),
      prisma.question.count({ where: { status: 'DRAFT', deletedAt: null } }),
      prisma.question.count({ where: { status: 'ARCHIVED', deletedAt: null } }),
      prisma.question.groupBy({
        by: ['category'],
        where: { deletedAt: null },
        orderBy: { category: 'asc' },
        _count: { id: true },
      }),
      prisma.question.groupBy({
        by: ['difficulty'],
        where: { deletedAt: null },
        orderBy: { difficulty: 'asc' },
        _count: { id: true },
      }),
      prisma.interviewSession.count({ where: { status: 'COMPLETED' } }),
      prisma.interviewSession.count({ where: { status: { in: ['PENDING', 'IN_PROGRESS'] } } }),
      prisma.response.count({ where: { status: 'SUBMITTED' } }),
      prisma.feedbackReport.count(),
      prisma.practiceTask.count(),
      prisma.interview.count(),
      prisma.interview.count({ where: { status: 'COMPLETED' } }),
      prisma.interview.count({ where: { status: 'INCOMPLETE' } }),
      prisma.question.count({ where: { interviewId: { not: null }, answer: { not: null } } }),
    ]);

    return {
      totalUsers,
      totalCandidates,
      totalSessions: totalSessions + adaptiveInterviews,
      totalEvaluations: totalEvaluations + completedAdaptiveInterviews,
      questionBank: {
        totalQuestions,
        activeQuestions,
        draftQuestions,
        archivedQuestions,
        byCategory: questionsByCategory.map((item) => ({
          category: item.category,
          count: getGroupedIdCount(item._count),
        })),
        byDifficulty: questionsByDifficulty.map((item) => ({
          difficulty: item.difficulty,
          count: getGroupedIdCount(item._count),
        })),
      },
      platformActivity: {
        completedSessions: completedSessions + completedAdaptiveInterviews,
        activeSessions: activeSessions + activeAdaptiveInterviews,
        submittedResponses: submittedResponses + adaptiveAnswers,
        feedbackReports,
        practiceTasks,
      },
    };
  }
}

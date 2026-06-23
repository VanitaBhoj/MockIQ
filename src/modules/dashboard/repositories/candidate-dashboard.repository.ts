import { prisma } from '../../../database/prisma.js';
import type { Prisma } from '../../../generated/prisma/client.js';

const sessionActivitySelect = {
  id: true,
  status: true,
  targetRole: true,
  category: true,
  createdAt: true,
  updatedAt: true,
  completedAt: true,
} satisfies Prisma.InterviewSessionSelect;

const evaluationActivitySelect = {
  id: true,
  sessionId: true,
  percentage: true,
  status: true,
  createdAt: true,
  evaluatedAt: true,
  generatedAt: true,
} satisfies Prisma.EvaluationSelect;

const feedbackActivitySelect = {
  id: true,
  sessionId: true,
  summary: true,
  createdAt: true,
} satisfies Prisma.FeedbackReportSelect;

const practiceTaskActivitySelect = {
  id: true,
  sessionId: true,
  title: true,
  status: true,
  completedAt: true,
  updatedAt: true,
  createdAt: true,
} satisfies Prisma.PracticeTaskSelect;

export type DashboardSessionActivityRecord = Prisma.InterviewSessionGetPayload<{
  select: typeof sessionActivitySelect;
}>;

export type DashboardEvaluationActivityRecord = Prisma.EvaluationGetPayload<{
  select: typeof evaluationActivitySelect;
}>;

export type DashboardFeedbackActivityRecord = Prisma.FeedbackReportGetPayload<{
  select: typeof feedbackActivitySelect;
}>;

export type DashboardPracticeTaskActivityRecord = Prisma.PracticeTaskGetPayload<{
  select: typeof practiceTaskActivitySelect;
}>;

export type CandidateDashboardMetrics = {
  totalInterviews: number;
  completedInterviews: number;
  activeInterviews: number;
  averageScore: number | null;
  bestScore: number | null;
  latestScore: number | null;
  firstScore: number | null;
  pendingTasks: number;
  completedTasks: number;
};

export type CandidateDashboardActivitySources = {
  sessions: DashboardSessionActivityRecord[];
  evaluations: DashboardEvaluationActivityRecord[];
  feedbackReports: DashboardFeedbackActivityRecord[];
  practiceTasks: DashboardPracticeTaskActivityRecord[];
  total: number;
};

export class CandidateDashboardRepository {
  async getMetrics(candidateId: string): Promise<CandidateDashboardMetrics> {
    const [
      totalInterviews,
      completedInterviews,
      activeInterviews,
      scoreAggregate,
      latestEvaluation,
      firstEvaluation,
      pendingTasks,
      completedTasks,
    ] = await prisma.$transaction([
      prisma.interviewSession.count({ where: { candidateId } }),
      prisma.interviewSession.count({ where: { candidateId, status: 'COMPLETED' } }),
      prisma.interviewSession.count({ where: { candidateId, status: { in: ['PENDING', 'IN_PROGRESS'] } } }),
      prisma.evaluation.aggregate({
        where: {
          candidateId,
          percentage: { not: null },
        },
        _avg: { percentage: true },
        _max: { percentage: true },
      }),
      prisma.evaluation.findFirst({
        where: {
          candidateId,
          percentage: { not: null },
        },
        orderBy: [{ evaluatedAt: 'desc' }, { generatedAt: 'desc' }, { createdAt: 'desc' }],
        select: { percentage: true },
      }),
      prisma.evaluation.findFirst({
        where: {
          candidateId,
          percentage: { not: null },
        },
        orderBy: [{ evaluatedAt: 'asc' }, { generatedAt: 'asc' }, { createdAt: 'asc' }],
        select: { percentage: true },
      }),
      prisma.practiceTask.count({ where: { candidateId, status: { in: ['PENDING', 'IN_PROGRESS'] } } }),
      prisma.practiceTask.count({ where: { candidateId, status: 'COMPLETED' } }),
    ]);

    return {
      totalInterviews,
      completedInterviews,
      activeInterviews,
      averageScore: scoreAggregate._avg.percentage === null ? null : Number(scoreAggregate._avg.percentage),
      bestScore: scoreAggregate._max.percentage === null ? null : Number(scoreAggregate._max.percentage),
      latestScore: latestEvaluation?.percentage === undefined ? null : Number(latestEvaluation.percentage),
      firstScore: firstEvaluation?.percentage === undefined ? null : Number(firstEvaluation.percentage),
      pendingTasks,
      completedTasks,
    };
  }

  async getActivitySources(candidateId: string, take: number): Promise<CandidateDashboardActivitySources> {
    const [sessions, evaluations, feedbackReports, practiceTasks, sessionCount, evaluationCount, feedbackCount, taskCount] =
      await prisma.$transaction([
        prisma.interviewSession.findMany({
          where: { candidateId },
          orderBy: { updatedAt: 'desc' },
          take,
          select: sessionActivitySelect,
        }),
        prisma.evaluation.findMany({
          where: { candidateId },
          orderBy: [{ evaluatedAt: 'desc' }, { generatedAt: 'desc' }, { createdAt: 'desc' }],
          take,
          select: evaluationActivitySelect,
        }),
        prisma.feedbackReport.findMany({
          where: { candidateId },
          orderBy: { createdAt: 'desc' },
          take,
          select: feedbackActivitySelect,
        }),
        prisma.practiceTask.findMany({
          where: { candidateId },
          orderBy: { updatedAt: 'desc' },
          take,
          select: practiceTaskActivitySelect,
        }),
        prisma.interviewSession.count({ where: { candidateId } }),
        prisma.evaluation.count({ where: { candidateId } }),
        prisma.feedbackReport.count({ where: { candidateId } }),
        prisma.practiceTask.count({ where: { candidateId } }),
      ]);

    return {
      sessions,
      evaluations,
      feedbackReports,
      practiceTasks,
      total: sessionCount + evaluationCount + feedbackCount + taskCount,
    };
  }
}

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
      evaluationScoreCount,
      adaptiveInterviews,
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
        select: { percentage: true, evaluatedAt: true, generatedAt: true, createdAt: true },
      }),
      prisma.evaluation.findFirst({
        where: {
          candidateId,
          percentage: { not: null },
        },
        orderBy: [{ evaluatedAt: 'asc' }, { generatedAt: 'asc' }, { createdAt: 'asc' }],
        select: { percentage: true, evaluatedAt: true, generatedAt: true, createdAt: true },
      }),
      prisma.practiceTask.count({ where: { candidateId, status: { in: ['PENDING', 'IN_PROGRESS'] } } }),
      prisma.practiceTask.count({ where: { candidateId, status: 'COMPLETED' } }),
      prisma.evaluation.count({ where: { candidateId, percentage: { not: null } } }),
      prisma.interview.findMany({
        where: { userId: candidateId },
        orderBy: { updatedAt: 'asc' },
        select: { status: true, finalScore: true, updatedAt: true },
      }),
    ]);

    const adaptiveScores = adaptiveInterviews.filter((item) => item.status === 'COMPLETED').map((item) => Number(item.finalScore));
    const scoreCount = evaluationScoreCount + adaptiveScores.length;
    const scoreTotal = Number(scoreAggregate._avg.percentage ?? 0) * evaluationScoreCount + adaptiveScores.reduce((sum, score) => sum + score, 0);
    const evaluationLatestAt = latestEvaluation
      ? (latestEvaluation.evaluatedAt ?? latestEvaluation.generatedAt ?? latestEvaluation.createdAt)
      : null;
    const evaluationFirstAt = firstEvaluation
      ? (firstEvaluation.evaluatedAt ?? firstEvaluation.generatedAt ?? firstEvaluation.createdAt)
      : null;
    const latestAdaptive = [...adaptiveInterviews].reverse().find((item) => item.status === 'COMPLETED');
    const firstAdaptive = adaptiveInterviews.find((item) => item.status === 'COMPLETED');
    const latestScore = latestAdaptive && (!evaluationLatestAt || latestAdaptive.updatedAt > evaluationLatestAt)
      ? Number(latestAdaptive.finalScore)
      : latestEvaluation?.percentage === undefined ? null : Number(latestEvaluation.percentage);
    const firstScore = firstAdaptive && (!evaluationFirstAt || firstAdaptive.updatedAt < evaluationFirstAt)
      ? Number(firstAdaptive.finalScore)
      : firstEvaluation?.percentage === undefined ? null : Number(firstEvaluation.percentage);

    return {
      totalInterviews: totalInterviews + adaptiveInterviews.length,
      completedInterviews: completedInterviews + adaptiveInterviews.filter((item) => item.status === 'COMPLETED').length,
      activeInterviews: activeInterviews + adaptiveInterviews.filter((item) => item.status === 'INCOMPLETE').length,
      averageScore: scoreCount ? scoreTotal / scoreCount : null,
      bestScore: Math.max(Number(scoreAggregate._max.percentage ?? 0), ...adaptiveScores) || null,
      latestScore,
      firstScore,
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

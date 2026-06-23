import { prisma } from '../../../database/prisma.js';
import type { Prisma } from '../../../generated/prisma/client.js';

export type AnalyticsDateRange = {
  from?: Date;
  to?: Date;
};

const evaluationTrendSelect = {
  id: true,
  sessionId: true,
  percentage: true,
  evaluatedAt: true,
  generatedAt: true,
  createdAt: true,
  questionScores: true,
} satisfies Prisma.EvaluationSelect;

const sessionTrendSelect = {
  id: true,
  status: true,
  startedAt: true,
  completedAt: true,
  createdAt: true,
} satisfies Prisma.InterviewSessionSelect;

const responseCategorySelect = {
  questionId: true,
  question: {
    select: {
      category: true,
    },
  },
} satisfies Prisma.ResponseSelect;

const practiceTaskTrendSelect = {
  id: true,
  status: true,
  createdAt: true,
  completedAt: true,
} satisfies Prisma.PracticeTaskSelect;

export type AnalyticsEvaluationRecord = Prisma.EvaluationGetPayload<{
  select: typeof evaluationTrendSelect;
}>;

export type AnalyticsSessionRecord = Prisma.InterviewSessionGetPayload<{
  select: typeof sessionTrendSelect;
}>;

export type AnalyticsResponseCategoryRecord = Prisma.ResponseGetPayload<{
  select: typeof responseCategorySelect;
}>;

export type AnalyticsPracticeTaskRecord = Prisma.PracticeTaskGetPayload<{
  select: typeof practiceTaskTrendSelect;
}>;

const buildDateFilter = (range: AnalyticsDateRange): Prisma.DateTimeFilter | undefined => {
  if (!range.from && !range.to) {
    return undefined;
  }

  return {
    ...(range.from ? { gte: range.from } : {}),
    ...(range.to ? { lte: range.to } : {}),
  };
};

const buildNullableDateFilter = (range: AnalyticsDateRange): Prisma.DateTimeNullableFilter | undefined => {
  if (!range.from && !range.to) {
    return undefined;
  }

  return {
    ...(range.from ? { gte: range.from } : {}),
    ...(range.to ? { lte: range.to } : {}),
  };
};

export class AnalyticsRepository {
  async getEvaluations(candidateId: string, range: AnalyticsDateRange): Promise<AnalyticsEvaluationRecord[]> {
    const dateFilter = buildNullableDateFilter(range);

    return prisma.evaluation.findMany({
      where: {
        candidateId,
        percentage: { not: null },
        ...(dateFilter ? { evaluatedAt: dateFilter } : {}),
      },
      orderBy: [{ evaluatedAt: 'asc' }, { generatedAt: 'asc' }, { createdAt: 'asc' }],
      select: evaluationTrendSelect,
    });
  }

  async getSessions(candidateId: string, range: AnalyticsDateRange): Promise<AnalyticsSessionRecord[]> {
    const dateFilter = buildDateFilter(range);

    return prisma.interviewSession.findMany({
      where: {
        candidateId,
        ...(dateFilter ? { createdAt: dateFilter } : {}),
      },
      orderBy: { createdAt: 'asc' },
      select: sessionTrendSelect,
    });
  }

  async getResponsesForSessions(candidateId: string, sessionIds: string[]): Promise<AnalyticsResponseCategoryRecord[]> {
    if (sessionIds.length === 0) {
      return [];
    }

    return prisma.response.findMany({
      where: {
        candidateId,
        sessionId: { in: sessionIds },
        status: 'SUBMITTED',
      },
      distinct: ['questionId'],
      select: responseCategorySelect,
    });
  }

  async getPracticeTasks(candidateId: string, range: AnalyticsDateRange): Promise<AnalyticsPracticeTaskRecord[]> {
    const dateFilter = buildDateFilter(range);
    const nullableDateFilter = buildNullableDateFilter(range);
    const where: Prisma.PracticeTaskWhereInput = { candidateId };

    if (dateFilter && nullableDateFilter) {
      where.OR = [{ createdAt: dateFilter }, { completedAt: nullableDateFilter }];
    }

    return prisma.practiceTask.findMany({
      where,
      orderBy: { createdAt: 'asc' },
      select: practiceTaskTrendSelect,
    });
  }
}

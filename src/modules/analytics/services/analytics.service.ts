import { UserRole } from '../../../generated/prisma/client.js';
import { hasUserAccess } from '../../../auth/role-access.js';
import { HttpError } from '../../../common/http-error.js';
import { httpStatus } from '../../../common/http-status.js';
import type {
  CategoryPerformanceDto,
  InterviewTrendDto,
  PracticeProgressDto,
  ScoreTrendDto,
} from '../dto/analytics.dto.js';
import {
  AnalyticsRepository,
  type AnalyticsDateRange,
  type AnalyticsEvaluationRecord,
} from '../repositories/analytics.repository.js';

type AnalyticsQuery = {
  from?: string;
  to?: string;
};

type QuestionScore = {
  questionId: string;
  percentage?: number;
  score?: number;
  maxScore?: number;
};

const round = (value: number): number => Math.round(value * 100) / 100;

const toMonthLabel = (date: Date): string => {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
};

const toDateLabel = (date: Date): string => date.toISOString().slice(0, 10);

const parseQuestionScores = (value: unknown): QuestionScore[] => (Array.isArray(value) ? (value as QuestionScore[]) : []);

const getQuestionPercentage = (questionScore: QuestionScore): number | null => {
  if (typeof questionScore.percentage === 'number') {
    return questionScore.percentage;
  }

  if (typeof questionScore.score === 'number' && typeof questionScore.maxScore === 'number' && questionScore.maxScore > 0) {
    return (questionScore.score / questionScore.maxScore) * 100;
  }

  if (typeof questionScore.score === 'number' && questionScore.score <= 100) {
    return questionScore.score;
  }

  return null;
};

const getEvaluationDate = (evaluation: AnalyticsEvaluationRecord): Date =>
  evaluation.evaluatedAt ?? evaluation.generatedAt ?? evaluation.createdAt;

const getRangeDto = (range: AnalyticsDateRange) => ({
  from: range.from?.toISOString() ?? null,
  to: range.to?.toISOString() ?? null,
});

export class AnalyticsService {
  constructor(private readonly analyticsRepository = new AnalyticsRepository()) {}

  async getScoreTrend(userId: string, role: UserRole, query: AnalyticsQuery): Promise<ScoreTrendDto> {
    this.ensureCandidate(role);
    const range = this.parseDateRange(query);
    const evaluations = await this.analyticsRepository.getEvaluations(userId, range);
    const points = evaluations.map((evaluation) => {
      const evaluatedAt = getEvaluationDate(evaluation);
      const value = round(Number(evaluation.percentage));

      return {
        evaluationId: evaluation.id,
        sessionId: evaluation.sessionId,
        label: toDateLabel(evaluatedAt),
        value,
        evaluatedAt: evaluatedAt.toISOString(),
      };
    });

    return {
      labels: points.map((point) => point.label),
      values: points.map((point) => point.value),
      points,
      dateRange: getRangeDto(range),
    };
  }

  async getInterviewTrend(userId: string, role: UserRole, query: AnalyticsQuery): Promise<InterviewTrendDto> {
    this.ensureCandidate(role);
    const range = this.parseDateRange(query);
    const sessions = await this.analyticsRepository.getSessions(userId, range);
    const buckets = new Map<string, { total: number; completed: number; active: number }>();

    for (const session of sessions) {
      const label = toMonthLabel(session.createdAt);
      const bucket = buckets.get(label) ?? { total: 0, completed: 0, active: 0 };
      bucket.total += 1;

      if (session.status === 'COMPLETED') {
        bucket.completed += 1;
      }

      if (session.status === 'PENDING' || session.status === 'IN_PROGRESS') {
        bucket.active += 1;
      }

      buckets.set(label, bucket);
    }

    const labels = [...buckets.keys()].sort();
    const values = labels.map((label) => buckets.get(label)?.total ?? 0);
    const completedValues = labels.map((label) => buckets.get(label)?.completed ?? 0);
    const activeValues = labels.map((label) => buckets.get(label)?.active ?? 0);
    const totalSessions = values.reduce((sum, value) => sum + value, 0);
    const totalCompleted = completedValues.reduce((sum, value) => sum + value, 0);

    return {
      labels,
      values,
      completedValues,
      activeValues,
      completionRate: totalSessions === 0 ? 0 : round((totalCompleted / totalSessions) * 100),
      dateRange: getRangeDto(range),
    };
  }

  async getCategoryPerformance(userId: string, role: UserRole, query: AnalyticsQuery): Promise<CategoryPerformanceDto> {
    this.ensureCandidate(role);
    const range = this.parseDateRange(query);
    const evaluations = await this.analyticsRepository.getEvaluations(userId, range);
    const sessionIds = [...new Set(evaluations.map((evaluation) => evaluation.sessionId))];
    const responses = await this.analyticsRepository.getResponsesForSessions(userId, sessionIds);
    const categoryByQuestionId = new Map(responses.map((response) => [response.questionId, response.question.category]));
    const categoryBuckets = new Map<string, { totalScore: number; count: number }>();

    for (const evaluation of evaluations) {
      for (const questionScore of parseQuestionScores(evaluation.questionScores)) {
        const category = categoryByQuestionId.get(questionScore.questionId);
        const percentage = getQuestionPercentage(questionScore);

        if (!category || percentage === null) {
          continue;
        }

        const bucket = categoryBuckets.get(category) ?? { totalScore: 0, count: 0 };
        bucket.totalScore += percentage;
        bucket.count += 1;
        categoryBuckets.set(category, bucket);
      }
    }

    const categories = [...categoryBuckets.entries()]
      .map(([category, bucket]) => ({
        category,
        averageScore: round(bucket.totalScore / bucket.count),
        answeredQuestions: bucket.count,
      }))
      .sort((left, right) => left.category.localeCompare(right.category));

    return {
      labels: categories.map((category) => category.category),
      values: categories.map((category) => category.averageScore),
      categories,
      dateRange: getRangeDto(range),
    };
  }

  async getPracticeProgress(userId: string, role: UserRole, query: AnalyticsQuery): Promise<PracticeProgressDto> {
    this.ensureCandidate(role);
    const range = this.parseDateRange(query);
    const tasks = await this.analyticsRepository.getPracticeTasks(userId, range);
    const buckets = new Map<string, { created: number; completed: number }>();

    for (const task of tasks) {
      const createdLabel = toMonthLabel(task.createdAt);
      const createdBucket = buckets.get(createdLabel) ?? { created: 0, completed: 0 };
      createdBucket.created += 1;
      buckets.set(createdLabel, createdBucket);

      if (task.completedAt) {
        const completedLabel = toMonthLabel(task.completedAt);
        const completedBucket = buckets.get(completedLabel) ?? { created: 0, completed: 0 };
        completedBucket.completed += 1;
        buckets.set(completedLabel, completedBucket);
      }
    }

    const labels = [...buckets.keys()].sort();
    const createdValues = labels.map((label) => buckets.get(label)?.created ?? 0);
    const completedValues = labels.map((label) => buckets.get(label)?.completed ?? 0);
    const totalCreated = createdValues.reduce((sum, value) => sum + value, 0);
    const totalCompleted = completedValues.reduce((sum, value) => sum + value, 0);
    const pendingTasks = tasks.filter((task) => task.status === 'PENDING' || task.status === 'IN_PROGRESS').length;
    const completedTasks = tasks.filter((task) => task.status === 'COMPLETED').length;

    return {
      labels,
      values: completedValues,
      completedValues,
      createdValues,
      completionRate: totalCreated === 0 ? 0 : round((totalCompleted / totalCreated) * 100),
      pendingTasks,
      completedTasks,
      dateRange: getRangeDto(range),
    };
  }

  private ensureCandidate(role: UserRole): void {
    if (!hasUserAccess(role)) {
      throw new HttpError(httpStatus.FORBIDDEN, 'ANALYTICS_FORBIDDEN', 'Only candidates can access personal analytics.');
    }
  }

  private parseDateRange(query: AnalyticsQuery): AnalyticsDateRange {
    return {
      ...(query.from ? { from: new Date(query.from) } : {}),
      ...(query.to ? { to: new Date(query.to) } : {}),
    };
  }
}

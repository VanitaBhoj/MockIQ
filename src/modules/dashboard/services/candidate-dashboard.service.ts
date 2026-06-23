import { UserRole } from '../../../generated/prisma/client.js';
import { hasUserAccess } from '../../../auth/role-access.js';
import { createPaginationMeta, getPaginationParams } from '../../../database/pagination.js';
import { HttpError } from '../../../common/http-error.js';
import { httpStatus } from '../../../common/http-status.js';
import type { CandidateDashboardActivityDto, CandidateDashboardDto } from '../dto/candidate-dashboard.dto.js';
import {
  CandidateDashboardRepository,
  type CandidateDashboardActivitySources,
  type CandidateDashboardMetrics,
  type DashboardEvaluationActivityRecord,
  type DashboardFeedbackActivityRecord,
  type DashboardPracticeTaskActivityRecord,
  type DashboardSessionActivityRecord,
} from '../repositories/candidate-dashboard.repository.js';

type CandidateDashboardQuery = {
  page?: number;
  limit?: number;
};

type ActivityWithDate = CandidateDashboardActivityDto & {
  activityDate: Date;
};

const roundMetric = (value: number | null): number | null => (value === null ? null : Math.round(value * 100) / 100);

const calculateImprovementPercentage = (metrics: CandidateDashboardMetrics): number => {
  if (metrics.firstScore === null || metrics.latestScore === null || metrics.firstScore <= 0) {
    return 0;
  }

  return Math.round(((metrics.latestScore - metrics.firstScore) / metrics.firstScore) * 10000) / 100;
};

export class CandidateDashboardService {
  constructor(private readonly dashboardRepository = new CandidateDashboardRepository()) {}

  async getCandidateDashboard(userId: string, role: UserRole, query: CandidateDashboardQuery): Promise<CandidateDashboardDto> {
    if (!hasUserAccess(role)) {
      throw new HttpError(httpStatus.FORBIDDEN, 'CANDIDATE_DASHBOARD_FORBIDDEN', 'Only candidates can access this dashboard.');
    }

    const pagination = getPaginationParams(query);
    const activityTake = pagination.skip + pagination.take;
    const [metrics, activitySources] = await Promise.all([
      this.dashboardRepository.getMetrics(userId),
      this.dashboardRepository.getActivitySources(userId, activityTake),
    ]);
    const activities = this.buildRecentActivity(activitySources).slice(pagination.skip, pagination.skip + pagination.take);

    return {
      overview: {
        totalInterviews: metrics.totalInterviews,
        completedInterviews: metrics.completedInterviews,
        activeInterviews: metrics.activeInterviews,
      },
      performance: {
        averageScore: roundMetric(metrics.averageScore),
        bestScore: roundMetric(metrics.bestScore),
        latestScore: roundMetric(metrics.latestScore),
        improvementPercentage: calculateImprovementPercentage(metrics),
      },
      practice: {
        pendingTasks: metrics.pendingTasks,
        completedTasks: metrics.completedTasks,
      },
      recentActivity: activities.map(({ activityDate: _activityDate, ...activity }) => activity),
      pagination: createPaginationMeta(activitySources.total, pagination),
    };
  }

  private buildRecentActivity(sources: CandidateDashboardActivitySources): ActivityWithDate[] {
    const activity = [
      ...sources.sessions.map((session) => this.sessionToActivity(session)),
      ...sources.evaluations.map((evaluation) => this.evaluationToActivity(evaluation)),
      ...sources.feedbackReports.map((report) => this.feedbackReportToActivity(report)),
      ...sources.practiceTasks.map((task) => this.practiceTaskToActivity(task)),
    ];

    return activity.sort((left, right) => right.activityDate.getTime() - left.activityDate.getTime());
  }

  private sessionToActivity(session: DashboardSessionActivityRecord): ActivityWithDate {
    const occurredAt = session.completedAt ?? session.updatedAt ?? session.createdAt;

    return {
      type: 'INTERVIEW_SESSION',
      entityId: session.id,
      title: session.status === 'COMPLETED' ? 'Interview completed' : 'Interview session updated',
      description: `${session.targetRole} ${session.category} session is ${session.status.toLowerCase().replace('_', ' ')}.`,
      occurredAt: occurredAt.toISOString(),
      activityDate: occurredAt,
    };
  }

  private evaluationToActivity(evaluation: DashboardEvaluationActivityRecord): ActivityWithDate {
    const occurredAt = evaluation.evaluatedAt ?? evaluation.generatedAt ?? evaluation.createdAt;
    const scoreText = evaluation.percentage === null ? 'without a final percentage' : `with ${Number(evaluation.percentage)}%`;

    return {
      type: 'EVALUATION',
      entityId: evaluation.id,
      title: 'Evaluation generated',
      description: `Evaluation was generated ${scoreText}.`,
      occurredAt: occurredAt.toISOString(),
      activityDate: occurredAt,
    };
  }

  private feedbackReportToActivity(report: DashboardFeedbackActivityRecord): ActivityWithDate {
    return {
      type: 'FEEDBACK_REPORT',
      entityId: report.id,
      title: 'Feedback report available',
      description: report.summary,
      occurredAt: report.createdAt.toISOString(),
      activityDate: report.createdAt,
    };
  }

  private practiceTaskToActivity(task: DashboardPracticeTaskActivityRecord): ActivityWithDate {
    const occurredAt = task.completedAt ?? task.updatedAt ?? task.createdAt;

    return {
      type: 'PRACTICE_TASK',
      entityId: task.id,
      title: task.status === 'COMPLETED' ? 'Practice task completed' : 'Practice task updated',
      description: task.title,
      occurredAt: occurredAt.toISOString(),
      activityDate: occurredAt,
    };
  }
}

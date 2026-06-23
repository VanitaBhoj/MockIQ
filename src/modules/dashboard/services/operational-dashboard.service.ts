import { AuditAction, UserRole } from '../../../generated/prisma/client.js';
import { AuditRepository } from '../../../auth/repositories/audit.repository.js';
import type { AuthContext } from '../../../auth/types/auth.types.js';
import { createPaginationMeta, getPaginationParams } from '../../../database/pagination.js';
import { HttpError } from '../../../common/http-error.js';
import { httpStatus } from '../../../common/http-status.js';
import type { AdminDashboardDto, CoachDashboardDto, OperationalActivityDto } from '../dto/operational-dashboard.dto.js';
import {
  OperationalDashboardRepository,
  type CoachActivitySources,
  type CoachEvaluationActivityRecord,
  type CoachFeedbackActivityRecord,
} from '../repositories/operational-dashboard.repository.js';

type OperationalDashboardQuery = {
  page?: number;
  limit?: number;
};

type ActivityWithDate = OperationalActivityDto & {
  activityDate: Date;
};

const roundMetric = (value: number | null): number | null => (value === null ? null : Math.round(value * 100) / 100);

export class OperationalDashboardService {
  constructor(
    private readonly operationalRepository = new OperationalDashboardRepository(),
    private readonly auditRepository = new AuditRepository(),
  ) {}

  async getCoachDashboard(
    userId: string,
    role: UserRole,
    query: OperationalDashboardQuery,
    context: AuthContext,
  ): Promise<CoachDashboardDto> {
    if (role !== UserRole.COACH) {
      throw new HttpError(httpStatus.FORBIDDEN, 'COACH_DASHBOARD_FORBIDDEN', 'Only coaches can access this dashboard.');
    }

    const pagination = getPaginationParams(query);
    const take = pagination.skip + pagination.take;
    const metrics = await this.operationalRepository.getCoachMetrics(userId);
    const activitySources = await this.operationalRepository.getCoachActivitySources(userId, metrics.assignedCandidateIds, take);
    const recentActivities = this.buildCoachActivities(activitySources).slice(pagination.skip, pagination.skip + pagination.take);

    await this.auditRepository.create({
      actorId: userId,
      action: AuditAction.VIEW,
      entityType: 'CoachDashboard',
      description: 'Coach dashboard viewed',
      metadata: {
        assignedCandidates: metrics.assignedCandidateIds.length,
        evaluationsCompleted: metrics.evaluationsCompleted,
      },
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });

    return {
      overview: {
        assignedCandidates: metrics.assignedCandidateIds.length,
        evaluationsCompleted: metrics.evaluationsCompleted,
        pendingReviews: metrics.pendingReviews,
      },
      performance: {
        averageCandidateScore: roundMetric(metrics.averageCandidateScore),
      },
      recentActivities: recentActivities.map(({ activityDate: _activityDate, ...activity }) => activity),
      pagination: createPaginationMeta(activitySources.total, pagination),
    };
  }

  async getAdminDashboard(userId: string, role: UserRole, context: AuthContext): Promise<AdminDashboardDto> {
    if (role !== UserRole.CONTENT_ADMIN) {
      throw new HttpError(httpStatus.FORBIDDEN, 'ADMIN_DASHBOARD_FORBIDDEN', 'Only content admins can access this dashboard.');
    }

    const metrics = await this.operationalRepository.getAdminMetrics();

    await this.auditRepository.create({
      actorId: userId,
      action: AuditAction.VIEW,
      entityType: 'AdminDashboard',
      description: 'Admin dashboard viewed',
      metadata: {
        totalUsers: metrics.totalUsers,
        totalSessions: metrics.totalSessions,
        totalEvaluations: metrics.totalEvaluations,
      },
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });

    return {
      overview: {
        totalUsers: metrics.totalUsers,
        totalCandidates: metrics.totalCandidates,
        totalSessions: metrics.totalSessions,
        totalEvaluations: metrics.totalEvaluations,
      },
      questionBank: metrics.questionBank,
      platformActivity: metrics.platformActivity,
    };
  }

  private buildCoachActivities(sources: CoachActivitySources): ActivityWithDate[] {
    return [
      ...sources.feedbackReports.map((report) => this.feedbackReportToActivity(report)),
      ...sources.evaluations.map((evaluation) => this.evaluationToActivity(evaluation)),
    ].sort((left, right) => right.activityDate.getTime() - left.activityDate.getTime());
  }

  private feedbackReportToActivity(report: CoachFeedbackActivityRecord): ActivityWithDate {
    return {
      type: 'FEEDBACK_REPORT',
      entityId: report.id,
      title: 'Feedback report reviewed',
      description: `${report.candidate.fullName}: ${report.summary}`,
      occurredAt: report.createdAt.toISOString(),
      activityDate: report.createdAt,
    };
  }

  private evaluationToActivity(evaluation: CoachEvaluationActivityRecord): ActivityWithDate {
    const occurredAt = evaluation.evaluatedAt ?? evaluation.generatedAt ?? evaluation.createdAt;
    const scoreText = evaluation.percentage === null ? 'without a final score' : `with ${Number(evaluation.percentage)}%`;

    return {
      type: 'EVALUATION',
      entityId: evaluation.id,
      title: 'Candidate evaluation completed',
      description: `${evaluation.candidate.fullName} received an evaluation ${scoreText}.`,
      occurredAt: occurredAt.toISOString(),
      activityDate: occurredAt,
    };
  }
}

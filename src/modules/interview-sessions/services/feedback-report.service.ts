import { AuditAction, UserRole } from '../../../generated/prisma/client.js';
import { hasUserAccess } from '../../../auth/role-access.js';
import { AuditRepository } from '../../../auth/repositories/audit.repository.js';
import type { AuthContext } from '../../../auth/types/auth.types.js';
import { HttpError } from '../../../common/http-error.js';
import { httpStatus } from '../../../common/http-status.js';
import { NotificationService } from '../../notifications/services/notification.service.js';
import type { FeedbackReportDto, QuestionFeedbackDto } from '../dto/feedback-report.dto.js';
import {
  FeedbackReportRepository,
  type FeedbackReportRecord,
  type SessionForReportRecord,
} from '../repositories/feedback-report.repository.js';

type EvaluationQuestionScore = {
  questionId: string;
  questionTitle: string;
  order: number;
  score: number;
  maxScore: number;
  percentage: number;
};

const jsonToStrings = (value: unknown): string[] => (Array.isArray(value) ? value.map(String) : []);

const jsonToQuestionScores = (value: unknown): EvaluationQuestionScore[] =>
  Array.isArray(value) ? (value as EvaluationQuestionScore[]) : [];

const splitLines = (text: string | null): string[] =>
  text
    ?.split('\n')
    .map((line) => line.trim())
    .filter(Boolean) ?? [];

const toReportDto = (report: FeedbackReportRecord): FeedbackReportDto => ({
  id: report.id,
  sessionId: report.sessionId,
  evaluationId: report.evaluationId,
  candidateId: report.candidateId,
  coachId: report.coachId,
  summary: report.summary,
  strengths: splitLines(report.strengthsText),
  weaknesses: splitLines(report.weaknessesText ?? report.improvementText),
  suggestions: splitLines(report.suggestionsText),
  questionFeedback: Array.isArray(report.questionFeedback) ? (report.questionFeedback as QuestionFeedbackDto[]) : [],
  coachFeedback: report.coachFeedback,
  reviewedAt: report.reviewedAt?.toISOString() ?? null,
  createdAt: report.createdAt.toISOString(),
  updatedAt: report.updatedAt.toISOString(),
});

export class FeedbackReportService {
  constructor(
    private readonly reportRepository = new FeedbackReportRepository(),
    private readonly auditRepository = new AuditRepository(),
    private readonly notificationService = new NotificationService(),
  ) {}

  async generateReport(sessionId: string, userId: string, role: UserRole, context: AuthContext): Promise<FeedbackReportDto> {
    const session = await this.getAccessibleSession(sessionId, userId, role);

    if (!session.evaluation) {
      throw new HttpError(httpStatus.BAD_REQUEST, 'EVALUATION_REQUIRED', 'Feedback report cannot be generated before evaluation exists.');
    }

    if (!hasUserAccess(role) && role !== UserRole.PLACEMENT_OFFICER) {
      throw new HttpError(httpStatus.FORBIDDEN, 'REPORT_GENERATION_FORBIDDEN', 'Only candidates or placement officers can generate reports.');
    }

    const generated = this.buildReportText(session);
    const report = await this.reportRepository.upsertReport({
      sessionId: session.id,
      evaluationId: session.evaluation.id,
      candidateId: session.candidateId,
      summary: generated.summary,
      strengthsText: generated.strengths.join('\n'),
      weaknessesText: generated.weaknesses.join('\n'),
      suggestionsText: generated.suggestions.join('\n'),
      questionFeedback: generated.questionFeedback,
    });

    await this.auditRepository.create({
      actorId: userId,
      action: AuditAction.CREATE,
      entityType: 'FeedbackReport',
      entityId: report.id,
      description: 'Feedback report generated from deterministic evaluation',
      metadata: { sessionId, evaluationId: session.evaluation.id },
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });

    await this.notificationService.notifyFeedbackReportGenerated({
      userId: session.candidateId,
      sessionId,
      reportId: report.id,
    });

    return toReportDto(report);
  }

  async getReport(sessionId: string, userId: string, role: UserRole): Promise<FeedbackReportDto> {
    await this.getAccessibleSession(sessionId, userId, role);
    const report = await this.reportRepository.findLatestBySessionId(sessionId);

    if (!report) {
      throw new HttpError(httpStatus.NOT_FOUND, 'FEEDBACK_REPORT_NOT_FOUND', 'Feedback report was not found for this session.');
    }

    return toReportDto(report);
  }

  private async getAccessibleSession(sessionId: string, userId: string, role: UserRole): Promise<SessionForReportRecord> {
    const session = await this.reportRepository.findSessionForReport(sessionId);

    if (!session) {
      throw new HttpError(httpStatus.NOT_FOUND, 'SESSION_NOT_FOUND', 'Interview session was not found.');
    }

    const latestReport = session.feedbackReports[0];

    if (hasUserAccess(role) && session.candidateId !== userId) {
      throw new HttpError(httpStatus.FORBIDDEN, 'REPORT_OWNERSHIP_REQUIRED', 'Candidates can only access their own reports.');
    }

    if (role === UserRole.COACH && latestReport?.coachId !== userId) {
      throw new HttpError(httpStatus.FORBIDDEN, 'REPORT_ASSIGNMENT_REQUIRED', 'Coaches can only access assigned candidate reports.');
    }

    return session;
  }

  private buildReportText(session: SessionForReportRecord): {
    summary: string;
    strengths: string[];
    weaknesses: string[];
    suggestions: string[];
    questionFeedback: QuestionFeedbackDto[];
  } {
    const evaluation = session.evaluation;

    if (!evaluation) {
      throw new HttpError(httpStatus.BAD_REQUEST, 'EVALUATION_REQUIRED', 'Feedback report cannot be generated before evaluation exists.');
    }

    const percentage = Number(evaluation.percentage ?? 0);
    const strengths = jsonToStrings(evaluation.strengths);
    const weaknesses = jsonToStrings(evaluation.weaknesses);
    const suggestions = jsonToStrings(evaluation.suggestions);
    const questionFeedback = jsonToQuestionScores(evaluation.questionScores).map((question) => ({
      questionId: question.questionId,
      questionTitle: question.questionTitle,
      order: question.order,
      score: question.score,
      maxScore: question.maxScore,
      feedback:
        question.percentage >= 75
          ? 'Strong answer. Keep the structure and keyword coverage consistent.'
          : question.percentage >= 50
            ? 'Partially effective answer. Add more expected points and clearer examples.'
            : 'Needs improvement. Revisit the concept and practice a more complete response.',
    }));

    return {
      summary: `You scored ${percentage}% in this mock interview. ${
        percentage >= 75
          ? 'Your performance is strong and close to interview-ready.'
          : percentage >= 50
            ? 'Your performance shows a workable base, but targeted practice is needed.'
            : 'Your performance needs focused revision before the next attempt.'
      }`,
      strengths,
      weaknesses,
      suggestions,
      questionFeedback,
    };
  }
}

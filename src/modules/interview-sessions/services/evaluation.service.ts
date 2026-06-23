import { AuditAction } from '../../../generated/prisma/client.js';
import { AuditRepository } from '../../../auth/repositories/audit.repository.js';
import type { AuthContext } from '../../../auth/types/auth.types.js';
import { HttpError } from '../../../common/http-error.js';
import { httpStatus } from '../../../common/http-status.js';
import { NotificationService } from '../../notifications/services/notification.service.js';
import type { EvaluateSessionDto, EvaluationDto, QuestionEvaluationDto } from '../dto/evaluation.dto.js';
import { EvaluationRepository, type EvaluationRecord, type SessionForEvaluationRecord } from '../repositories/evaluation.repository.js';
import { EvaluationScoringService } from './evaluation-scoring.service.js';

const jsonArrayToStrings = (value: unknown): string[] => (Array.isArray(value) ? value.map(String) : []);

const jsonArrayToQuestionScores = (value: unknown): QuestionEvaluationDto[] => {
  if (!Array.isArray(value)) {
    return [];
  }

  return value as QuestionEvaluationDto[];
};

const toEvaluationDto = (evaluation: EvaluationRecord): EvaluationDto => ({
  id: evaluation.id,
  sessionId: evaluation.sessionId,
  candidateId: evaluation.candidateId,
  totalScore: evaluation.totalScore?.toString() ?? null,
  maxScore: evaluation.maxScore?.toString() ?? null,
  percentage: evaluation.percentage?.toString() ?? null,
  strengths: jsonArrayToStrings(evaluation.strengths),
  weaknesses: jsonArrayToStrings(evaluation.weaknesses),
  suggestions: jsonArrayToStrings(evaluation.suggestions),
  status: evaluation.status,
  evaluatedAt: evaluation.evaluatedAt?.toISOString() ?? null,
  questionScores: jsonArrayToQuestionScores(evaluation.questionScores),
  createdAt: evaluation.createdAt.toISOString(),
  updatedAt: evaluation.updatedAt.toISOString(),
});

export class EvaluationService {
  constructor(
    private readonly evaluationRepository = new EvaluationRepository(),
    private readonly scoringService = new EvaluationScoringService(),
    private readonly auditRepository = new AuditRepository(),
    private readonly notificationService = new NotificationService(),
  ) {}

  async evaluateSession(
    sessionId: string,
    candidateId: string,
    dto: EvaluateSessionDto,
    context: AuthContext,
  ): Promise<EvaluationDto> {
    const session = await this.getOwnedSession(sessionId, candidateId);

    if (session.evaluation && !dto.reEvaluate) {
      throw new HttpError(
        httpStatus.CONFLICT,
        'EVALUATION_ALREADY_EXISTS',
        'Evaluation already exists. Set reEvaluate to true to regenerate it.',
      );
    }

    this.ensureSessionReadyForEvaluation(session);
    const scoringResult = this.scoringService.scoreSession(session);
    const evaluation = await this.evaluationRepository.upsertEvaluation({
      sessionId,
      candidateId,
      totalScore: scoringResult.totalScore,
      maxScore: scoringResult.maxScore,
      percentage: scoringResult.percentage,
      strengths: scoringResult.strengths,
      weaknesses: scoringResult.weaknesses,
      suggestions: scoringResult.suggestions,
      questionScores: scoringResult.questionScores,
    });

    await this.auditRepository.create({
      actorId: candidateId,
      action: AuditAction.GENERATE_EVALUATION,
      entityType: 'Evaluation',
      entityId: evaluation.id,
      description: 'Rule-based evaluation generated',
      metadata: { sessionId, percentage: scoringResult.percentage, reEvaluate: dto.reEvaluate ?? false },
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });

    await this.notificationService.notifyEvaluationCompleted({
      userId: candidateId,
      sessionId,
      evaluationId: evaluation.id,
    });

    return toEvaluationDto(evaluation);
  }

  async getEvaluation(sessionId: string, candidateId: string): Promise<EvaluationDto> {
    await this.getOwnedSession(sessionId, candidateId);
    const evaluation = await this.evaluationRepository.findBySessionId(sessionId);

    if (!evaluation) {
      throw new HttpError(httpStatus.NOT_FOUND, 'EVALUATION_NOT_FOUND', 'Evaluation was not found for this session.');
    }

    return toEvaluationDto(evaluation);
  }

  private async getOwnedSession(sessionId: string, candidateId: string): Promise<SessionForEvaluationRecord> {
    const session = await this.evaluationRepository.findSessionForEvaluation(sessionId);

    if (!session) {
      throw new HttpError(httpStatus.NOT_FOUND, 'SESSION_NOT_FOUND', 'Interview session was not found.');
    }

    if (session.candidateId !== candidateId) {
      throw new HttpError(httpStatus.FORBIDDEN, 'SESSION_OWNERSHIP_REQUIRED', 'You cannot access another candidate session.');
    }

    return session;
  }

  private ensureSessionReadyForEvaluation(session: SessionForEvaluationRecord): void {
    const activeQuestionIds =
      session.template?.questions
        .filter((templateQuestion) => templateQuestion.question.status === 'ACTIVE' && !templateQuestion.question.deletedAt)
        .map((templateQuestion) => templateQuestion.question.id) ?? [];
    const submittedQuestionIds = new Set(session.responses.map((response) => response.questionId));
    const allAnswered = activeQuestionIds.length > 0 && activeQuestionIds.every((questionId) => submittedQuestionIds.has(questionId));

    if (session.status !== 'COMPLETED' && !allAnswered) {
      throw new HttpError(
        httpStatus.BAD_REQUEST,
        'SESSION_NOT_READY_FOR_EVALUATION',
        'Only completed or fully answered sessions can be evaluated.',
      );
    }
  }
}

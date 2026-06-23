import { AuditAction, type InterviewSessionStatus } from '../../../generated/prisma/client.js';
import { AuditRepository } from '../../../auth/repositories/audit.repository.js';
import type { AuthContext } from '../../../auth/types/auth.types.js';
import { HttpError } from '../../../common/http-error.js';
import { httpStatus } from '../../../common/http-status.js';
import { NotificationService } from '../../notifications/services/notification.service.js';
import type {
  CurrentQuestionResponseDto,
  RuntimeQuestionDto,
  SessionProgressResponseDto,
  SessionRuntimeStateDto,
} from '../dto/interview-session-runtime.dto.js';
import {
  InterviewSessionRuntimeRepository,
  type RuntimeSessionRecord,
} from '../repositories/interview-session-runtime.repository.js';

const terminalStatuses: InterviewSessionStatus[] = ['COMPLETED', 'CANCELLED'];

const calculateRemainingTimeSeconds = (session: RuntimeSessionRecord): number | null => {
  if (!session.startedAt) {
    return null;
  }

  const durationSeconds = session.duration * 60;
  const elapsedSeconds = Math.floor((Date.now() - session.startedAt.getTime()) / 1000);
  return Math.max(durationSeconds - elapsedSeconds, 0);
};

const getOrderedQuestions = (session: RuntimeSessionRecord) =>
  session.template?.questions.filter(
    (templateQuestion) => templateQuestion.question.status === 'ACTIVE' && !templateQuestion.question.deletedAt,
  ) ?? [];

const getAnsweredCount = (session: RuntimeSessionRecord): number =>
  new Set(session.responses.filter((response) => response.status === 'SUBMITTED').map((response) => response.questionId)).size;

const toQuestionDto = (session: RuntimeSessionRecord): RuntimeQuestionDto | null => {
  const current = getOrderedQuestions(session).find(
    (templateQuestion) => templateQuestion.order === session.currentQuestionOrder,
  );

  if (!current) {
    return null;
  }

  return {
    id: current.question.id,
    title: current.question.title,
    questionText: current.question.questionText,
    category: current.question.category,
    subCategory: current.question.subCategory,
    difficulty: current.question.difficulty,
    questionType: current.question.questionType,
    expectedAnswer: current.question.expectedAnswer,
    keywords: current.question.keywords,
    tags: current.question.tags,
    order: current.order,
  };
};

const toRuntimeStateDto = (session: RuntimeSessionRecord): SessionRuntimeStateDto => {
  const answeredQuestions = getAnsweredCount(session);
  const totalQuestions = getOrderedQuestions(session).length || session.totalQuestions;

  return {
    id: session.id,
    candidateId: session.candidateId,
    templateId: session.templateId,
    status: session.status,
    startedAt: session.startedAt?.toISOString() ?? null,
    completedAt: session.completedAt?.toISOString() ?? null,
    duration: session.duration,
    score: session.score?.toString() ?? null,
    currentQuestionOrder: session.currentQuestionOrder,
    totalQuestions,
    answeredQuestions,
    remainingTimeSeconds: calculateRemainingTimeSeconds(session),
    progressPercentage: totalQuestions > 0 ? Math.round((answeredQuestions / totalQuestions) * 100) : 0,
  };
};

export class InterviewSessionRuntimeService {
  constructor(
    private readonly runtimeRepository = new InterviewSessionRuntimeRepository(),
    private readonly auditRepository = new AuditRepository(),
    private readonly notificationService = new NotificationService(),
  ) {}

  async startSession(sessionId: string, candidateId: string, context: AuthContext): Promise<CurrentQuestionResponseDto> {
    const session = await this.getOwnedSession(sessionId, candidateId);
    this.ensureNotTerminal(session);

    if (session.status !== 'PENDING') {
      throw new HttpError(httpStatus.BAD_REQUEST, 'SESSION_ALREADY_STARTED', 'Interview session has already been started.');
    }

    this.ensureSessionHasQuestions(session);
    const startedSession = await this.runtimeRepository.startSession(sessionId);

    await this.auditRepository.create({
      actorId: candidateId,
      action: AuditAction.UPDATE,
      entityType: 'InterviewSession',
      entityId: sessionId,
      description: 'Interview session started',
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });

    return {
      session: toRuntimeStateDto(startedSession),
      question: toQuestionDto(startedSession),
    };
  }

  async getCurrentQuestion(sessionId: string, candidateId: string): Promise<CurrentQuestionResponseDto> {
    let session = await this.getOwnedActiveSession(sessionId, candidateId);
    session = await this.completeIfTimeExpired(session, candidateId);

    if (terminalStatuses.includes(session.status)) {
      throw new HttpError(httpStatus.BAD_REQUEST, 'SESSION_NOT_ACTIVE', 'Interview session is no longer active.');
    }

    return {
      session: toRuntimeStateDto(session),
      question: toQuestionDto(session),
    };
  }

  async moveToNextQuestion(sessionId: string, candidateId: string, context: AuthContext): Promise<CurrentQuestionResponseDto> {
    let session = await this.getOwnedActiveSession(sessionId, candidateId);
    session = await this.completeIfTimeExpired(session, candidateId);
    this.ensureNotTerminal(session);

    const orderedQuestions = getOrderedQuestions(session);
    this.ensureSessionHasQuestions(session);

    const answeredQuestions = getAnsweredCount(session);

    if (answeredQuestions >= orderedQuestions.length || session.currentQuestionOrder >= orderedQuestions.length) {
      const completedSession = await this.completeWithAudit(session.id, candidateId, context, 'Interview session auto-completed');
      return {
        session: toRuntimeStateDto(completedSession),
        question: null,
      };
    }

    const nextSession = await this.runtimeRepository.updateCurrentQuestionOrder(session.id, session.currentQuestionOrder + 1);

    await this.auditRepository.create({
      actorId: candidateId,
      action: AuditAction.UPDATE,
      entityType: 'InterviewSession',
      entityId: sessionId,
      description: 'Candidate moved to next interview question',
      metadata: { currentQuestionOrder: nextSession.currentQuestionOrder },
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });

    return {
      session: toRuntimeStateDto(nextSession),
      question: toQuestionDto(nextSession),
    };
  }

  async completeSession(sessionId: string, candidateId: string, context: AuthContext): Promise<SessionProgressResponseDto> {
    const session = await this.getOwnedActiveSession(sessionId, candidateId);
    this.ensureNotTerminal(session);

    const completedSession = await this.completeWithAudit(session.id, candidateId, context, 'Interview session completed manually');
    return {
      ...toRuntimeStateDto(completedSession),
      isComplete: true,
    };
  }

  async getProgress(sessionId: string, candidateId: string): Promise<SessionProgressResponseDto> {
    let session = await this.getOwnedSession(sessionId, candidateId);

    if (!terminalStatuses.includes(session.status)) {
      session = await this.completeIfTimeExpired(session, candidateId);
    }

    const state = toRuntimeStateDto(session);
    return {
      ...state,
      isComplete: session.status === 'COMPLETED',
    };
  }

  private async getOwnedSession(sessionId: string, candidateId: string): Promise<RuntimeSessionRecord> {
    const session = await this.runtimeRepository.findRuntimeSession(sessionId);

    if (!session) {
      throw new HttpError(httpStatus.NOT_FOUND, 'SESSION_NOT_FOUND', 'Interview session was not found.');
    }

    if (session.candidateId !== candidateId) {
      throw new HttpError(httpStatus.FORBIDDEN, 'SESSION_OWNERSHIP_REQUIRED', 'You cannot access another candidate session.');
    }

    return session;
  }

  private async getOwnedActiveSession(sessionId: string, candidateId: string): Promise<RuntimeSessionRecord> {
    const session = await this.getOwnedSession(sessionId, candidateId);

    if (session.status === 'PENDING') {
      throw new HttpError(httpStatus.BAD_REQUEST, 'SESSION_NOT_STARTED', 'Interview session must be started first.');
    }

    this.ensureNotTerminal(session);
    return session;
  }

  private ensureNotTerminal(session: RuntimeSessionRecord): void {
    if (session.status === 'COMPLETED') {
      throw new HttpError(httpStatus.BAD_REQUEST, 'SESSION_COMPLETED', 'Interview session is already completed.');
    }

    if (session.status === 'CANCELLED') {
      throw new HttpError(httpStatus.BAD_REQUEST, 'SESSION_CANCELLED', 'Interview session is cancelled.');
    }
  }

  private ensureSessionHasQuestions(session: RuntimeSessionRecord): void {
    if (getOrderedQuestions(session).length === 0) {
      throw new HttpError(httpStatus.BAD_REQUEST, 'SESSION_HAS_NO_QUESTIONS', 'Interview session template has no active questions.');
    }
  }

  private async completeIfTimeExpired(session: RuntimeSessionRecord, candidateId: string): Promise<RuntimeSessionRecord> {
    const remainingTimeSeconds = calculateRemainingTimeSeconds(session);

    if (session.status === 'IN_PROGRESS' && remainingTimeSeconds === 0) {
      const completedSession = await this.runtimeRepository.completeSession(session.id);
      await this.notificationService.notifySessionCompleted({ userId: candidateId, sessionId: session.id });
      return completedSession;
    }

    const totalQuestions = getOrderedQuestions(session).length;
    const answeredQuestions = getAnsweredCount(session);

    if (session.status === 'IN_PROGRESS' && totalQuestions > 0 && answeredQuestions >= totalQuestions) {
      const completedSession = await this.runtimeRepository.completeSession(session.id);
      await this.notificationService.notifySessionCompleted({ userId: candidateId, sessionId: session.id });
      return completedSession;
    }

    void candidateId;
    return session;
  }

  private async completeWithAudit(
    sessionId: string,
    candidateId: string,
    context: AuthContext,
    description: string,
  ): Promise<RuntimeSessionRecord> {
    const completedSession = await this.runtimeRepository.completeSession(sessionId);

    await this.auditRepository.create({
      actorId: candidateId,
      action: AuditAction.COMPLETE_SESSION,
      entityType: 'InterviewSession',
      entityId: sessionId,
      description,
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });

    await this.notificationService.notifySessionCompleted({
      userId: candidateId,
      sessionId,
    });

    return completedSession;
  }
}

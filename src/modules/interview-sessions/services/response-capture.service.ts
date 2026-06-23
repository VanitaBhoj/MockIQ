import { AuditAction, type ResponseStatus } from '../../../generated/prisma/client.js';
import { AuditRepository } from '../../../auth/repositories/audit.repository.js';
import type { AuthContext } from '../../../auth/types/auth.types.js';
import { HttpError } from '../../../common/http-error.js';
import { httpStatus } from '../../../common/http-status.js';
import type { CreateResponseDto, ResponseDto, UpdateResponseDto } from '../dto/response-capture.dto.js';
import {
  ResponseCaptureRepository,
  type ResponseRecord,
  type ResponseSessionRecord,
} from '../repositories/response-capture.repository.js';

const getQuestionOrderMap = (session: ResponseSessionRecord): Map<string, number> => {
  return new Map(session.template?.questions.map((templateQuestion) => [templateQuestion.questionId, templateQuestion.order]) ?? []);
};

const getActiveQuestionIds = (session: ResponseSessionRecord): Set<string> => {
  return new Set(
    session.template?.questions
      .filter((templateQuestion) => templateQuestion.question.status === 'ACTIVE' && !templateQuestion.question.deletedAt)
      .map((templateQuestion) => templateQuestion.questionId) ?? [],
  );
};

const toResponseDto = (response: ResponseRecord, orderMap: Map<string, number>): ResponseDto => ({
  id: response.id,
  sessionId: response.sessionId,
  questionId: response.questionId,
  candidateId: response.candidateId,
  answerText: response.answerText,
  status: response.status,
  timeTakenSeconds: response.timeTakenSeconds,
  submittedAt: response.submittedAt.toISOString(),
  createdAt: response.createdAt.toISOString(),
  updatedAt: response.updatedAt.toISOString(),
  question: {
    id: response.question.id,
    title: response.question.title,
    order: orderMap.get(response.questionId) ?? null,
  },
});

export class ResponseCaptureService {
  constructor(
    private readonly responseRepository = new ResponseCaptureRepository(),
    private readonly auditRepository = new AuditRepository(),
  ) {}

  async createResponse(
    sessionId: string,
    candidateId: string,
    dto: CreateResponseDto,
    context: AuthContext,
  ): Promise<ResponseDto> {
    const session = await this.getOwnedInProgressSession(sessionId, candidateId);
    this.ensureQuestionBelongsToSession(session, dto.questionId);

    const existingResponse = await this.responseRepository.findBySessionAndQuestion(sessionId, dto.questionId);

    if (existingResponse) {
      throw new HttpError(
        httpStatus.CONFLICT,
        'RESPONSE_ALREADY_EXISTS',
        'A response already exists for this question. Use PATCH to update drafts.',
      );
    }

    const response = await this.responseRepository.create(candidateId, sessionId, dto);
    await this.auditResponse(candidateId, response.id, dto.status ?? 'DRAFT', context, 'Candidate response created');
    await this.autoCompleteIfAllSubmitted(sessionId, candidateId, context);

    return toResponseDto(response, getQuestionOrderMap(session));
  }

  async updateResponse(
    sessionId: string,
    responseId: string,
    candidateId: string,
    dto: UpdateResponseDto,
    context: AuthContext,
  ): Promise<ResponseDto> {
    const session = await this.getOwnedInProgressSession(sessionId, candidateId);
    const response = await this.responseRepository.findById(responseId);

    if (!response || response.sessionId !== sessionId || response.candidateId !== candidateId) {
      throw new HttpError(httpStatus.NOT_FOUND, 'RESPONSE_NOT_FOUND', 'Response was not found for this session.');
    }

    this.ensureQuestionBelongsToSession(session, response.questionId);

    if (response.status === 'SUBMITTED') {
      throw new HttpError(
        httpStatus.CONFLICT,
        'RESPONSE_ALREADY_SUBMITTED',
        'Final submitted responses cannot be edited or submitted again.',
      );
    }

    const updatedResponse = await this.responseRepository.update(responseId, dto);
    await this.auditResponse(candidateId, responseId, dto.status ?? response.status, context, 'Candidate response updated');
    await this.autoCompleteIfAllSubmitted(sessionId, candidateId, context);

    return toResponseDto(updatedResponse, getQuestionOrderMap(session));
  }

  async listResponses(sessionId: string, candidateId: string): Promise<ResponseDto[]> {
    const session = await this.getOwnedSession(sessionId, candidateId);
    const responses = await this.responseRepository.listBySession(sessionId);
    const orderMap = getQuestionOrderMap(session);

    return responses.map((response) => toResponseDto(response, orderMap));
  }

  private async getOwnedSession(sessionId: string, candidateId: string): Promise<ResponseSessionRecord> {
    const session = await this.responseRepository.findSessionForResponse(sessionId);

    if (!session) {
      throw new HttpError(httpStatus.NOT_FOUND, 'SESSION_NOT_FOUND', 'Interview session was not found.');
    }

    if (session.candidateId !== candidateId) {
      throw new HttpError(httpStatus.FORBIDDEN, 'SESSION_OWNERSHIP_REQUIRED', 'You cannot access another candidate session.');
    }

    return session;
  }

  private async getOwnedInProgressSession(sessionId: string, candidateId: string): Promise<ResponseSessionRecord> {
    const session = await this.getOwnedSession(sessionId, candidateId);

    if (session.status === 'COMPLETED') {
      throw new HttpError(httpStatus.BAD_REQUEST, 'SESSION_COMPLETED', 'Interview session is already completed.');
    }

    if (session.status === 'CANCELLED') {
      throw new HttpError(httpStatus.BAD_REQUEST, 'SESSION_CANCELLED', 'Interview session is cancelled.');
    }

    if (session.status !== 'IN_PROGRESS') {
      throw new HttpError(httpStatus.BAD_REQUEST, 'SESSION_NOT_IN_PROGRESS', 'Responses can only be saved after the session is started.');
    }

    return session;
  }

  private ensureQuestionBelongsToSession(session: ResponseSessionRecord, questionId: string): void {
    const activeQuestionIds = getActiveQuestionIds(session);

    if (!activeQuestionIds.has(questionId)) {
      throw new HttpError(
        httpStatus.BAD_REQUEST,
        'QUESTION_NOT_IN_SESSION',
        'Question does not belong to this interview session template.',
      );
    }
  }

  private async autoCompleteIfAllSubmitted(sessionId: string, candidateId: string, context: AuthContext): Promise<void> {
    const freshSession = await this.responseRepository.findSessionForResponse(sessionId);

    if (!freshSession || freshSession.status !== 'IN_PROGRESS') {
      return;
    }

    const activeQuestionIds = getActiveQuestionIds(freshSession);
    const submittedQuestionIds = new Set(
      freshSession.responses.filter((response) => response.status === 'SUBMITTED').map((response) => response.questionId),
    );

    const allSubmitted = activeQuestionIds.size > 0 && [...activeQuestionIds].every((questionId) => submittedQuestionIds.has(questionId));

    if (!allSubmitted) {
      return;
    }

    await this.responseRepository.completeSession(sessionId);
    await this.auditRepository.create({
      actorId: candidateId,
      action: AuditAction.COMPLETE_SESSION,
      entityType: 'InterviewSession',
      entityId: sessionId,
      description: 'Interview session auto-completed after all responses were submitted',
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });
  }

  private async auditResponse(
    candidateId: string,
    responseId: string,
    status: ResponseStatus,
    context: AuthContext,
    description: string,
  ): Promise<void> {
    await this.auditRepository.create({
      actorId: candidateId,
      action: AuditAction.SUBMIT_RESPONSE,
      entityType: 'Response',
      entityId: responseId,
      description,
      metadata: { status },
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });
  }
}

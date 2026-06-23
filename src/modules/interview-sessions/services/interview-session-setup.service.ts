import { AuditAction, UserRole } from '../../../generated/prisma/client.js';
import { hasUserAccess } from '../../../auth/role-access.js';
import { AuditRepository } from '../../../auth/repositories/audit.repository.js';
import type { AuthContext } from '../../../auth/types/auth.types.js';
import { HttpError } from '../../../common/http-error.js';
import { httpStatus } from '../../../common/http-status.js';
import type { SetupInterviewSessionDto, InterviewSessionSetupResponseDto } from '../dto/interview-session-setup.dto.js';
import {
  InterviewSessionRepository,
  type InterviewSessionSetupRecord,
  type TemplateForSetupRecord,
} from '../repositories/interview-session.repository.js';

const toSessionDto = (session: InterviewSessionSetupRecord): InterviewSessionSetupResponseDto => ({
  id: session.id,
  candidateId: session.candidateId,
  templateId: session.templateId,
  status: session.status,
  startedAt: session.startedAt?.toISOString() ?? null,
  completedAt: session.completedAt?.toISOString() ?? null,
  duration: session.duration,
  score: session.score?.toString() ?? null,
  currentQuestionOrder: session.currentQuestionOrder,
  language: session.language,
  targetRole: session.targetRole,
  difficulty: session.difficulty,
  totalQuestions: session.totalQuestions,
  template: session.template
    ? {
        id: session.template.id,
        title: session.template.title,
        interviewType: session.template.interviewType,
      }
    : null,
  questions:
    session.template?.questions.map((templateQuestion) => ({
      id: templateQuestion.question.id,
      title: templateQuestion.question.title,
      order: templateQuestion.order,
    })) ?? [],
  createdAt: session.createdAt.toISOString(),
});

export class InterviewSessionSetupService {
  constructor(
    private readonly interviewSessionRepository = new InterviewSessionRepository(),
    private readonly auditRepository = new AuditRepository(),
  ) {}

  async setupSession(
    candidateId: string,
    userRole: UserRole,
    dto: SetupInterviewSessionDto,
    context: AuthContext,
  ): Promise<InterviewSessionSetupResponseDto> {
    if (!hasUserAccess(userRole)) {
      throw new HttpError(httpStatus.FORBIDDEN, 'CANDIDATE_ONLY', 'Only candidates can start interview sessions.');
    }

    const template = await this.interviewSessionRepository.findPublishedTemplateForSetup(dto.templateId);

    if (!template) {
      throw new HttpError(httpStatus.NOT_FOUND, 'TEMPLATE_NOT_FOUND', 'Published interview template was not found.');
    }

    this.validateTemplateSelection(dto, template);

    const session = await this.interviewSessionRepository.createSession(candidateId, dto, template);

    await this.auditRepository.create({
      actorId: candidateId,
      action: AuditAction.CREATE,
      entityType: 'InterviewSession',
      entityId: session.id,
      description: 'Candidate interview session created from template',
      metadata: {
        templateId: template.id,
        interviewType: dto.interviewType,
        targetRole: dto.targetRole,
        difficulty: dto.difficulty,
        language: dto.language,
      },
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });

    return toSessionDto(session);
  }

  private validateTemplateSelection(dto: SetupInterviewSessionDto, template: TemplateForSetupRecord): void {
    if (template.questions.length === 0 || template.totalQuestions === 0) {
      throw new HttpError(httpStatus.BAD_REQUEST, 'TEMPLATE_HAS_NO_QUESTIONS', 'Selected template does not contain questions.');
    }

    const inactiveQuestion = template.questions.find(
      (templateQuestion) => templateQuestion.question.status !== 'ACTIVE' || templateQuestion.question.deletedAt,
    );

    if (inactiveQuestion) {
      throw new HttpError(
        httpStatus.BAD_REQUEST,
        'TEMPLATE_HAS_INACTIVE_QUESTIONS',
        'Selected template contains inactive or deleted questions.',
      );
    }

    if (template.interviewType.toLowerCase() !== dto.interviewType.toLowerCase()) {
      throw new HttpError(httpStatus.BAD_REQUEST, 'INTERVIEW_TYPE_MISMATCH', 'Selected template does not match interview type.');
    }

    if (template.targetRole.toLowerCase() !== dto.targetRole.toLowerCase()) {
      throw new HttpError(httpStatus.BAD_REQUEST, 'TARGET_ROLE_MISMATCH', 'Selected template does not match target role.');
    }

    if (template.difficulty !== dto.difficulty) {
      throw new HttpError(httpStatus.BAD_REQUEST, 'DIFFICULTY_MISMATCH', 'Selected template does not match difficulty.');
    }
  }
}

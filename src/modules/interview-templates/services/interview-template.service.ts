import { AuditAction, InterviewTemplateStatus, UserRole } from '../../../generated/prisma/client.js';
import { AuditRepository } from '../../../auth/repositories/audit.repository.js';
import type { AuthContext } from '../../../auth/types/auth.types.js';
import { HttpError } from '../../../common/http-error.js';
import { httpStatus } from '../../../common/http-status.js';
import { createPaginatedResult, getPaginationParams } from '../../../database/pagination.js';
import type {
  CreateInterviewTemplateDto,
  InterviewTemplateDto,
  InterviewTemplateListDto,
  InterviewTemplateListQueryDto,
  UpdateInterviewTemplateDto,
} from '../dto/interview-template.dto.js';
import {
  InterviewTemplateRepository,
  type InterviewTemplateRecord,
} from '../repositories/interview-template.repository.js';

const toTemplateDto = (template: InterviewTemplateRecord): InterviewTemplateDto => ({
  id: template.id,
  title: template.title,
  description: template.description,
  interviewType: template.interviewType,
  targetRole: template.targetRole,
  difficulty: template.difficulty,
  duration: template.duration,
  totalQuestions: template.totalQuestions,
  status: template.status,
  createdBy: template.createdBy,
  questions: template.questions.map((templateQuestion) => ({
    id: templateQuestion.question.id,
    title: templateQuestion.question.title,
    category: templateQuestion.question.category,
    difficulty: templateQuestion.question.difficulty,
    questionType: templateQuestion.question.questionType,
    order: templateQuestion.order,
  })),
  createdAt: template.createdAt.toISOString(),
  updatedAt: template.updatedAt.toISOString(),
});

export class InterviewTemplateService {
  constructor(
    private readonly templateRepository = new InterviewTemplateRepository(),
    private readonly auditRepository = new AuditRepository(),
  ) {}

  async createTemplate(userId: string, dto: CreateInterviewTemplateDto, context: AuthContext): Promise<InterviewTemplateDto> {
    await this.validateTemplatePayload(dto);
    const template = await this.templateRepository.create(userId, dto);

    await this.auditRepository.create({
      actorId: userId,
      action: AuditAction.CREATE,
      entityType: 'InterviewTemplate',
      entityId: template.id,
      description: 'Interview template created',
      metadata: { title: template.title, status: template.status, totalQuestions: template.totalQuestions },
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });

    return toTemplateDto(template);
  }

  async updateTemplate(
    id: string,
    userId: string,
    dto: UpdateInterviewTemplateDto,
    context: AuthContext,
  ): Promise<InterviewTemplateDto> {
    const existing = await this.ensureTemplateExists(id, true);

    if (existing.deletedAt) {
      throw new HttpError(httpStatus.NOT_FOUND, 'TEMPLATE_NOT_FOUND', 'Interview template was not found.');
    }

    await this.validateTemplatePayload(dto, id);
    this.validateStatusTransition(existing.status, dto.status);

    const template = await this.templateRepository.update(id, dto);

    await this.auditRepository.create({
      actorId: userId,
      action: AuditAction.UPDATE,
      entityType: 'InterviewTemplate',
      entityId: id,
      description: 'Interview template updated',
      metadata: { updatedFields: Object.keys(dto), previousStatus: existing.status, status: template.status },
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });

    return toTemplateDto(template);
  }

  async deleteTemplate(id: string, userId: string, context: AuthContext): Promise<InterviewTemplateDto> {
    await this.ensureTemplateExists(id);
    const template = await this.templateRepository.softDelete(id);

    await this.auditRepository.create({
      actorId: userId,
      action: AuditAction.DELETE,
      entityType: 'InterviewTemplate',
      entityId: id,
      description: 'Interview template archived and soft deleted',
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });

    return toTemplateDto(template);
  }

  async getTemplate(id: string, role: UserRole): Promise<InterviewTemplateDto> {
    const template = await this.templateRepository.findById(id);

    if (!template || (role !== UserRole.CONTENT_ADMIN && template.status !== InterviewTemplateStatus.PUBLISHED)) {
      throw new HttpError(httpStatus.NOT_FOUND, 'TEMPLATE_NOT_FOUND', 'Interview template was not found.');
    }

    return toTemplateDto(template);
  }

  async listTemplates(query: InterviewTemplateListQueryDto, role: UserRole): Promise<InterviewTemplateListDto> {
    const pagination = getPaginationParams(query);
    const includeArchived = role === UserRole.CONTENT_ADMIN;
    const { page: _page, limit: _limit, ...filters } = query;
    const result = await this.templateRepository.list({
      ...filters,
      skip: pagination.skip,
      take: pagination.take,
      includeArchived,
    });
    const paginated = createPaginatedResult(result.items.map(toTemplateDto), result.total, pagination);

    return {
      items: paginated.items,
      pagination: paginated.pagination,
    };
  }

  private async validateTemplatePayload(dto: CreateInterviewTemplateDto | UpdateInterviewTemplateDto, excludeId?: string): Promise<void> {
    if (dto.title) {
      const duplicate = await this.templateRepository.findActiveByTitle(dto.title, excludeId);

      if (duplicate) {
        throw new HttpError(httpStatus.CONFLICT, 'TEMPLATE_TITLE_EXISTS', 'An active template with this title already exists.');
      }
    }

    if (dto.questionIds) {
      const activeQuestions = await this.templateRepository.findActiveQuestionsByIds(dto.questionIds);

      if (activeQuestions.length !== dto.questionIds.length) {
        throw new HttpError(
          httpStatus.BAD_REQUEST,
          'INVALID_TEMPLATE_QUESTIONS',
          'All template questions must exist, be active, and not be deleted.',
        );
      }
    }

    if (dto.status === InterviewTemplateStatus.PUBLISHED && dto.questionIds && dto.questionIds.length === 0) {
      throw new HttpError(httpStatus.BAD_REQUEST, 'TEMPLATE_REQUIRES_QUESTIONS', 'Published templates must include questions.');
    }
  }

  private validateStatusTransition(currentStatus: InterviewTemplateStatus, nextStatus?: InterviewTemplateStatus): void {
    if (!nextStatus || currentStatus === nextStatus) {
      return;
    }

    const allowedTransitions: Record<InterviewTemplateStatus, InterviewTemplateStatus[]> = {
      DRAFT: [InterviewTemplateStatus.PUBLISHED, InterviewTemplateStatus.ARCHIVED],
      PUBLISHED: [InterviewTemplateStatus.ARCHIVED, InterviewTemplateStatus.DRAFT],
      ARCHIVED: [InterviewTemplateStatus.DRAFT],
    };

    if (!allowedTransitions[currentStatus].includes(nextStatus)) {
      throw new HttpError(
        httpStatus.BAD_REQUEST,
        'INVALID_TEMPLATE_STATUS_TRANSITION',
        `Cannot move template from ${currentStatus} to ${nextStatus}.`,
      );
    }
  }

  private async ensureTemplateExists(id: string, includeDeleted = false): Promise<InterviewTemplateRecord> {
    const template = await this.templateRepository.findById(id, includeDeleted);

    if (!template) {
      throw new HttpError(httpStatus.NOT_FOUND, 'TEMPLATE_NOT_FOUND', 'Interview template was not found.');
    }

    return template;
  }
}

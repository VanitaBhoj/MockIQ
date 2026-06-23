import { AuditAction, UserRole } from '../../../generated/prisma/client.js';
import { AuditRepository } from '../../../auth/repositories/audit.repository.js';
import type { AuthContext } from '../../../auth/types/auth.types.js';
import { HttpError } from '../../../common/http-error.js';
import { httpStatus } from '../../../common/http-status.js';
import { createPaginatedResult, getPaginationParams } from '../../../database/pagination.js';
import type { CreateQuestionDto, QuestionDto, QuestionListDto, QuestionListQueryDto, UpdateQuestionDto } from '../dto/question.dto.js';
import { QuestionRepository, type QuestionRecord } from '../repositories/question.repository.js';

const toQuestionDto = (question: QuestionRecord): QuestionDto => ({
  id: question.id,
  title: question.title,
  questionText: question.questionText,
  category: question.category,
  subCategory: question.subCategory,
  difficulty: question.difficulty,
  questionType: question.questionType,
  expectedAnswer: question.expectedAnswer,
  keywords: question.keywords,
  tags: question.tags,
  createdBy: question.createdBy,
  status: question.status,
  createdAt: question.createdAt.toISOString(),
  updatedAt: question.updatedAt.toISOString(),
});

export class QuestionService {
  constructor(
    private readonly questionRepository = new QuestionRepository(),
    private readonly auditRepository = new AuditRepository(),
  ) {}

  async createQuestion(userId: string, dto: CreateQuestionDto, context: AuthContext): Promise<QuestionDto> {
    const question = await this.questionRepository.create(userId, dto);

    await this.auditRepository.create({
      actorId: userId,
      action: AuditAction.CREATE,
      entityType: 'Question',
      entityId: question.id,
      description: 'Question created',
      metadata: { title: question.title, category: question.category },
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });

    return toQuestionDto(question);
  }

  async updateQuestion(id: string, userId: string, dto: UpdateQuestionDto, context: AuthContext): Promise<QuestionDto> {
    await this.ensureQuestionExists(id);
    const question = await this.questionRepository.update(id, userId, dto);

    await this.auditRepository.create({
      actorId: userId,
      action: AuditAction.UPDATE,
      entityType: 'Question',
      entityId: id,
      description: 'Question updated',
      metadata: { updatedFields: Object.keys(dto) },
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });

    return toQuestionDto(question);
  }

  async deleteQuestion(id: string, userId: string, context: AuthContext): Promise<QuestionDto> {
    await this.ensureQuestionExists(id);
    const question = await this.questionRepository.softDelete(id, userId);

    await this.auditRepository.create({
      actorId: userId,
      action: AuditAction.DELETE,
      entityType: 'Question',
      entityId: id,
      description: 'Question soft deleted',
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });

    return toQuestionDto(question);
  }

  async getQuestion(id: string): Promise<QuestionDto> {
    const question = await this.questionRepository.findById(id);

    if (!question) {
      throw new HttpError(httpStatus.NOT_FOUND, 'QUESTION_NOT_FOUND', 'Question was not found.');
    }

    return toQuestionDto(question);
  }

  async listQuestions(query: QuestionListQueryDto, role: UserRole): Promise<QuestionListDto> {
    const pagination = getPaginationParams(query);
    const includeDeleted = role === UserRole.CONTENT_ADMIN;
    const { page: _page, limit: _limit, ...filters } = query;
    const result = await this.questionRepository.list({
      ...filters,
      skip: pagination.skip,
      take: pagination.take,
      includeDeleted,
    });
    const paginated = createPaginatedResult(result.items.map(toQuestionDto), result.total, pagination);

    return {
      items: paginated.items,
      pagination: paginated.pagination,
    };
  }

  private async ensureQuestionExists(id: string): Promise<void> {
    const question = await this.questionRepository.findById(id, true);

    if (!question) {
      throw new HttpError(httpStatus.NOT_FOUND, 'QUESTION_NOT_FOUND', 'Question was not found.');
    }
  }
}

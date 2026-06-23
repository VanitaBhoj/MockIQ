import { prisma } from '../../../database/prisma.js';
import type { InterviewTemplateStatus, Prisma } from '../../../generated/prisma/client.js';
import type {
  CreateInterviewTemplateDto,
  InterviewTemplateListQueryDto,
  UpdateInterviewTemplateDto,
} from '../dto/interview-template.dto.js';

export const interviewTemplateSelect = {
  id: true,
  title: true,
  description: true,
  interviewType: true,
  targetRole: true,
  difficulty: true,
  duration: true,
  totalQuestions: true,
  status: true,
  deletedAt: true,
  createdAt: true,
  updatedAt: true,
  createdBy: {
    select: {
      id: true,
      fullName: true,
      email: true,
    },
  },
  questions: {
    orderBy: { order: 'asc' },
    select: {
      order: true,
      question: {
        select: {
          id: true,
          title: true,
          category: true,
          difficulty: true,
          questionType: true,
        },
      },
    },
  },
} satisfies Prisma.InterviewTemplateSelect;

export type InterviewTemplateRecord = Prisma.InterviewTemplateGetPayload<{
  select: typeof interviewTemplateSelect;
}>;

export type InterviewTemplateListOptions = Omit<InterviewTemplateListQueryDto, 'page' | 'limit'> & {
  skip: number;
  take: number;
  includeArchived?: boolean;
};

export class InterviewTemplateRepository {
  async create(createdById: string, dto: CreateInterviewTemplateDto): Promise<InterviewTemplateRecord> {
    return prisma.interviewTemplate.create({
      data: {
        title: dto.title,
        ...(dto.description !== undefined ? { description: dto.description } : {}),
        interviewType: dto.interviewType,
        targetRole: dto.targetRole,
        difficulty: dto.difficulty,
        duration: dto.duration,
        totalQuestions: dto.questionIds.length,
        status: dto.status ?? 'DRAFT',
        createdBy: {
          connect: { id: createdById },
        },
        questions: {
          create: dto.questionIds.map((questionId, index) => ({
            questionId,
            order: index + 1,
          })),
        },
      },
      select: interviewTemplateSelect,
    });
  }

  async findById(id: string, includeDeleted = false): Promise<InterviewTemplateRecord | null> {
    return prisma.interviewTemplate.findFirst({
      where: {
        id,
        ...(includeDeleted ? {} : { deletedAt: null }),
      },
      select: interviewTemplateSelect,
    });
  }

  async findActiveByTitle(title: string, excludeId?: string): Promise<{ id: string } | null> {
    return prisma.interviewTemplate.findFirst({
      where: {
        title,
        deletedAt: null,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    });
  }

  async findActiveQuestionsByIds(questionIds: string[]): Promise<Array<{ id: string }>> {
    return prisma.question.findMany({
      where: {
        id: { in: questionIds },
        status: 'ACTIVE',
        deletedAt: null,
      },
      select: { id: true },
    });
  }

  async update(id: string, dto: UpdateInterviewTemplateDto): Promise<InterviewTemplateRecord> {
    return prisma.$transaction(async (tx) => {
      if (dto.questionIds) {
        await tx.interviewTemplateQuestion.deleteMany({
          where: { templateId: id },
        });
      }

      return tx.interviewTemplate.update({
        where: { id },
        data: {
          ...(dto.title !== undefined ? { title: dto.title } : {}),
          ...(dto.description !== undefined ? { description: dto.description } : {}),
          ...(dto.interviewType !== undefined ? { interviewType: dto.interviewType } : {}),
          ...(dto.targetRole !== undefined ? { targetRole: dto.targetRole } : {}),
          ...(dto.difficulty !== undefined ? { difficulty: dto.difficulty } : {}),
          ...(dto.duration !== undefined ? { duration: dto.duration } : {}),
          ...(dto.status !== undefined ? { status: dto.status } : {}),
          ...(dto.questionIds
            ? {
                totalQuestions: dto.questionIds.length,
                questions: {
                  create: dto.questionIds.map((questionId, index) => ({
                    questionId,
                    order: index + 1,
                  })),
                },
              }
            : {}),
        },
        select: interviewTemplateSelect,
      });
    });
  }

  async softDelete(id: string): Promise<InterviewTemplateRecord> {
    return prisma.interviewTemplate.update({
      where: { id },
      data: {
        status: 'ARCHIVED',
        deletedAt: new Date(),
      },
      select: interviewTemplateSelect,
    });
  }

  async list(options: InterviewTemplateListOptions): Promise<{ items: InterviewTemplateRecord[]; total: number }> {
    const where = this.buildWhere(options);
    const [items, total] = await prisma.$transaction([
      prisma.interviewTemplate.findMany({
        where,
        skip: options.skip,
        take: options.take,
        orderBy: { createdAt: 'desc' },
        select: interviewTemplateSelect,
      }),
      prisma.interviewTemplate.count({ where }),
    ]);

    return { items, total };
  }

  private buildWhere(options: InterviewTemplateListOptions): Prisma.InterviewTemplateWhereInput {
    const search = options.search?.trim();
    const defaultStatus: InterviewTemplateStatus | undefined =
      options.status ?? (options.includeArchived ? undefined : 'PUBLISHED');

    return {
      deletedAt: null,
      ...(defaultStatus ? { status: defaultStatus } : {}),
      ...(options.difficulty ? { difficulty: options.difficulty } : {}),
      ...(options.interviewType ? { interviewType: { contains: options.interviewType, mode: 'insensitive' } } : {}),
      ...(options.targetRole ? { targetRole: { contains: options.targetRole, mode: 'insensitive' } } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
              { interviewType: { contains: search, mode: 'insensitive' } },
              { targetRole: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };
  }
}

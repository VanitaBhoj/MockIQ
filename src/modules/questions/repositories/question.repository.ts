import { prisma } from '../../../database/prisma.js';
import type { Prisma, QuestionCategory, QuestionStatus } from '../../../generated/prisma/client.js';
import type { CreateQuestionDto, QuestionListQueryDto, UpdateQuestionDto } from '../dto/question.dto.js';

export const questionSelect = {
  id: true,
  title: true,
  questionText: true,
  category: true,
  subCategory: true,
  difficulty: true,
  questionType: true,
  expectedAnswer: true,
  keywords: true,
  tags: true,
  status: true,
  createdAt: true,
  updatedAt: true,
  createdBy: {
    select: {
      id: true,
      fullName: true,
      email: true,
    },
  },
} satisfies Prisma.QuestionSelect;

export type QuestionRecord = Prisma.QuestionGetPayload<{
  select: typeof questionSelect;
}>;

export type QuestionListOptions = Omit<QuestionListQueryDto, 'page' | 'limit'> & {
  skip: number;
  take: number;
  includeDeleted?: boolean;
};

export class QuestionRepository {
  async create(createdById: string, dto: CreateQuestionDto): Promise<QuestionRecord> {
    return prisma.question.create({
      data: {
        ...dto,
        createdById,
        updatedById: createdById,
      },
      select: questionSelect,
    });
  }

  async findById(id: string, includeDeleted = false): Promise<QuestionRecord | null> {
    return prisma.question.findFirst({
      where: {
        id,
        ...(includeDeleted ? {} : { deletedAt: null }),
      },
      select: questionSelect,
    });
  }

  async update(id: string, updatedById: string, dto: UpdateQuestionDto): Promise<QuestionRecord> {
    return prisma.question.update({
      where: { id },
      data: {
        ...dto,
        updatedById,
      },
      select: questionSelect,
    });
  }

  async softDelete(id: string, updatedById: string): Promise<QuestionRecord> {
    return prisma.question.update({
      where: { id },
      data: {
        status: 'ARCHIVED',
        deletedAt: new Date(),
        updatedById,
      },
      select: questionSelect,
    });
  }

  async list(options: QuestionListOptions): Promise<{ items: QuestionRecord[]; total: number }> {
    const where = this.buildWhere(options);

    const [items, total] = await prisma.$transaction([
      prisma.question.findMany({
        where,
        skip: options.skip,
        take: options.take,
        orderBy: { createdAt: 'desc' },
        select: questionSelect,
      }),
      prisma.question.count({ where }),
    ]);

    return { items, total };
  }

  private buildWhere(options: QuestionListOptions): Prisma.QuestionWhereInput {
    const search = options.search?.trim();
    const tag = options.tag?.trim();
    const defaultStatus: QuestionStatus | undefined = options.status ?? (options.includeDeleted ? undefined : 'ACTIVE');
    const category: QuestionCategory | undefined = options.category;

    return {
      ...(options.includeDeleted ? {} : { deletedAt: null }),
      ...(defaultStatus ? { status: defaultStatus } : {}),
      ...(category ? { category } : {}),
      ...(options.difficulty ? { difficulty: options.difficulty } : {}),
      ...(options.questionType ? { questionType: options.questionType } : {}),
      ...(tag ? { tags: { has: tag } } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { questionText: { contains: search, mode: 'insensitive' } },
              { tags: { has: search } },
              { keywords: { has: search } },
            ],
          }
        : {}),
    };
  }
}

import { prisma } from '../../database/prisma.js';
import type { DifficultyLevel, Prisma, QuestionCategory, QuestionType } from '../../generated/prisma/client.js';

const candidateContextSelect = {
  id: true,
  fullName: true,
  candidateProfile: {
    select: {
      education: true,
      experienceLevel: true,
      targetRole: true,
      targetCompany: true,
      targetInterviewType: true,
      skills: true,
      resumeSummary: true,
      profileCompletion: true,
    },
  },
  candidateEvaluations: {
    select: {
      id: true,
      sessionId: true,
      percentage: true,
      weaknesses: true,
      suggestions: true,
      questionScores: true,
      evaluatedAt: true,
      generatedAt: true,
      createdAt: true,
    },
    orderBy: [{ evaluatedAt: 'desc' }, { generatedAt: 'desc' }, { createdAt: 'desc' }],
    take: 5,
  },
} satisfies Prisma.UserSelect;

const questionBankSelect = {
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
  targetRole: true,
} satisfies Prisma.QuestionSelect;

export type CandidateAdaptiveContextRecord = Prisma.UserGetPayload<{
  select: typeof candidateContextSelect;
}>;

export type AdaptiveQuestionBankRecord = Prisma.QuestionGetPayload<{
  select: typeof questionBankSelect;
}>;

export class AdaptiveQuestionRepository {
  async getCandidateContext(candidateId: string): Promise<CandidateAdaptiveContextRecord | null> {
    return prisma.user.findUnique({
      where: { id: candidateId },
      select: candidateContextSelect,
    });
  }

  async getCandidateWeakAreas(candidateId: string, limit = 10): Promise<string[]> {
    const tasks = await prisma.practiceTask.findMany({
      where: {
        candidateId,
        status: { in: ['PENDING', 'IN_PROGRESS'] },
      },
      select: {
        category: true,
        title: true,
      },
      orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
      take: limit,
    });

    return [...new Set(tasks.flatMap((task) => [task.category, task.title]).filter(Boolean))].slice(0, limit);
  }

  async findActiveQuestionBankQuestions(options: {
    targetRole?: string;
    category?: QuestionCategory;
    difficulty?: DifficultyLevel;
    questionType?: QuestionType;
    excludeQuestionIds?: string[];
    take: number;
  }): Promise<AdaptiveQuestionBankRecord[]> {
    const targetRole = options.targetRole?.trim();

    return prisma.question.findMany({
      where: {
        deletedAt: null,
        status: 'ACTIVE',
        ...(options.category ? { category: options.category } : {}),
        ...(options.difficulty ? { difficulty: options.difficulty } : {}),
        ...(options.questionType ? { questionType: options.questionType } : {}),
        ...(targetRole
          ? {
              OR: [{ targetRole: null }, { targetRole: { contains: targetRole, mode: 'insensitive' } }],
            }
          : {}),
        ...(options.excludeQuestionIds?.length ? { id: { notIn: options.excludeQuestionIds } } : {}),
      },
      orderBy: [{ difficulty: 'desc' }, { createdAt: 'desc' }],
      take: options.take,
      select: questionBankSelect,
    });
  }
}

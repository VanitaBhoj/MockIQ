import { prisma } from '../../../database/prisma.js';
import type { Prisma } from '../../../generated/prisma/client.js';
import type { SetupInterviewSessionDto } from '../dto/interview-session-setup.dto.js';

const templateForSetupSelect = {
  id: true,
  title: true,
  interviewType: true,
  targetRole: true,
  difficulty: true,
  duration: true,
  totalQuestions: true,
  status: true,
  deletedAt: true,
  questions: {
    orderBy: { order: 'asc' },
    select: {
      order: true,
      question: {
        select: {
          id: true,
          title: true,
          status: true,
          deletedAt: true,
        },
      },
    },
  },
} satisfies Prisma.InterviewTemplateSelect;

export const interviewSessionSetupSelect = {
  id: true,
  candidateId: true,
  templateId: true,
  status: true,
  startedAt: true,
  completedAt: true,
  duration: true,
  score: true,
  currentQuestionOrder: true,
  language: true,
  targetRole: true,
  difficulty: true,
  totalQuestions: true,
  createdAt: true,
  template: {
    select: {
      id: true,
      title: true,
      interviewType: true,
      questions: {
        orderBy: { order: 'asc' },
        select: {
          order: true,
          question: {
            select: {
              id: true,
              title: true,
            },
          },
        },
      },
    },
  },
} satisfies Prisma.InterviewSessionSelect;

export type TemplateForSetupRecord = Prisma.InterviewTemplateGetPayload<{
  select: typeof templateForSetupSelect;
}>;

export type InterviewSessionSetupRecord = Prisma.InterviewSessionGetPayload<{
  select: typeof interviewSessionSetupSelect;
}>;

export class InterviewSessionRepository {
  async findPublishedTemplateForSetup(templateId: string): Promise<TemplateForSetupRecord | null> {
    return prisma.interviewTemplate.findFirst({
      where: {
        id: templateId,
        status: 'PUBLISHED',
        deletedAt: null,
      },
      select: templateForSetupSelect,
    });
  }

  async createSession(candidateId: string, dto: SetupInterviewSessionDto, template: TemplateForSetupRecord): Promise<InterviewSessionSetupRecord> {
    return prisma.interviewSession.create({
      data: {
        candidateId,
        templateId: template.id,
        targetRole: dto.targetRole,
        category: template.interviewType,
        difficulty: dto.difficulty,
        language: dto.language,
        status: 'PENDING',
        startedAt: null,
        completedAt: null,
        duration: template.duration,
        score: null,
        currentQuestionOrder: 1,
        totalQuestions: template.totalQuestions,
      },
      select: interviewSessionSetupSelect,
    });
  }
}

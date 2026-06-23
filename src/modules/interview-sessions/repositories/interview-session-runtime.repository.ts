import { prisma } from '../../../database/prisma.js';
import type { InterviewSessionStatus, Prisma } from '../../../generated/prisma/client.js';

const runtimeSessionSelect = {
  id: true,
  candidateId: true,
  templateId: true,
  status: true,
  startedAt: true,
  completedAt: true,
  duration: true,
  score: true,
  currentQuestionOrder: true,
  totalQuestions: true,
  template: {
    select: {
      id: true,
      questions: {
        orderBy: { order: 'asc' },
        select: {
          order: true,
          question: {
            select: {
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
              deletedAt: true,
            },
          },
        },
      },
    },
  },
  responses: {
    select: {
      questionId: true,
      status: true,
    },
  },
} satisfies Prisma.InterviewSessionSelect;

export type RuntimeSessionRecord = Prisma.InterviewSessionGetPayload<{
  select: typeof runtimeSessionSelect;
}>;

export class InterviewSessionRuntimeRepository {
  async findRuntimeSession(sessionId: string): Promise<RuntimeSessionRecord | null> {
    return prisma.interviewSession.findUnique({
      where: { id: sessionId },
      select: runtimeSessionSelect,
    });
  }

  async startSession(sessionId: string): Promise<RuntimeSessionRecord> {
    return prisma.interviewSession.update({
      where: { id: sessionId },
      data: {
        status: 'IN_PROGRESS',
        startedAt: new Date(),
        currentQuestionOrder: 1,
      },
      select: runtimeSessionSelect,
    });
  }

  async updateCurrentQuestionOrder(sessionId: string, currentQuestionOrder: number): Promise<RuntimeSessionRecord> {
    return prisma.interviewSession.update({
      where: { id: sessionId },
      data: { currentQuestionOrder },
      select: runtimeSessionSelect,
    });
  }

  async completeSession(sessionId: string): Promise<RuntimeSessionRecord> {
    return prisma.interviewSession.update({
      where: { id: sessionId },
      data: {
        status: 'COMPLETED',
        completedAt: new Date(),
      },
      select: runtimeSessionSelect,
    });
  }

  async setStatus(sessionId: string, status: InterviewSessionStatus): Promise<RuntimeSessionRecord> {
    return prisma.interviewSession.update({
      where: { id: sessionId },
      data: {
        status,
        ...(status === 'COMPLETED' ? { completedAt: new Date() } : {}),
      },
      select: runtimeSessionSelect,
    });
  }
}

import { prisma } from '../../../database/prisma.js';
import type { Prisma } from '../../../generated/prisma/client.js';
import type { CreateResponseDto, UpdateResponseDto } from '../dto/response-capture.dto.js';

const responseSelect = {
  id: true,
  sessionId: true,
  questionId: true,
  candidateId: true,
  answerText: true,
  status: true,
  timeTakenSeconds: true,
  submittedAt: true,
  createdAt: true,
  updatedAt: true,
  question: {
    select: {
      id: true,
      title: true,
    },
  },
} satisfies Prisma.ResponseSelect;

const responseSessionSelect = {
  id: true,
  candidateId: true,
  templateId: true,
  status: true,
  totalQuestions: true,
  template: {
    select: {
      questions: {
        select: {
          order: true,
          questionId: true,
          question: {
            select: {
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
      id: true,
      questionId: true,
      status: true,
    },
  },
} satisfies Prisma.InterviewSessionSelect;

export type ResponseRecord = Prisma.ResponseGetPayload<{
  select: typeof responseSelect;
}>;

export type ResponseSessionRecord = Prisma.InterviewSessionGetPayload<{
  select: typeof responseSessionSelect;
}>;

export class ResponseCaptureRepository {
  async findSessionForResponse(sessionId: string): Promise<ResponseSessionRecord | null> {
    return prisma.interviewSession.findUnique({
      where: { id: sessionId },
      select: responseSessionSelect,
    });
  }

  async findBySessionAndQuestion(sessionId: string, questionId: string): Promise<ResponseRecord | null> {
    return prisma.response.findUnique({
      where: {
        sessionId_questionId: {
          sessionId,
          questionId,
        },
      },
      select: responseSelect,
    });
  }

  async findById(responseId: string): Promise<ResponseRecord | null> {
    return prisma.response.findUnique({
      where: { id: responseId },
      select: responseSelect,
    });
  }

  async listBySession(sessionId: string): Promise<ResponseRecord[]> {
    return prisma.response.findMany({
      where: { sessionId },
      orderBy: { createdAt: 'asc' },
      select: responseSelect,
    });
  }

  async create(candidateId: string, sessionId: string, dto: CreateResponseDto): Promise<ResponseRecord> {
    const now = new Date();

    return prisma.response.create({
      data: {
        session: {
          connect: { id: sessionId },
        },
        candidate: {
          connect: { id: candidateId },
        },
        question: {
          connect: { id: dto.questionId },
        },
        answerText: dto.answerText,
        status: dto.status ?? 'DRAFT',
        ...(dto.timeTakenSeconds !== undefined ? { timeTakenSeconds: dto.timeTakenSeconds } : {}),
        submittedAt: dto.status === 'SUBMITTED' ? now : now,
      },
      select: responseSelect,
    });
  }

  async update(responseId: string, dto: UpdateResponseDto): Promise<ResponseRecord> {
    return prisma.response.update({
      where: { id: responseId },
      data: {
        ...(dto.answerText !== undefined ? { answerText: dto.answerText } : {}),
        ...(dto.status !== undefined ? { status: dto.status } : {}),
        ...(dto.status === 'SUBMITTED' ? { submittedAt: new Date() } : {}),
        ...(dto.timeTakenSeconds !== undefined ? { timeTakenSeconds: dto.timeTakenSeconds } : {}),
      },
      select: responseSelect,
    });
  }

  async completeSession(sessionId: string): Promise<void> {
    await prisma.interviewSession.update({
      where: { id: sessionId },
      data: {
        status: 'COMPLETED',
        completedAt: new Date(),
      },
    });
  }
}

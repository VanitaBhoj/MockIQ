import { prisma } from '../../../database/prisma.js';
import type { DifficultyLevel, PracticeTaskPriority, PracticeTaskStatus, Prisma } from '../../../generated/prisma/client.js';

const practiceTaskSelect = {
  id: true,
  candidateId: true,
  sessionId: true,
  title: true,
  description: true,
  category: true,
  priority: true,
  status: true,
  dueDate: true,
  completedAt: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.PracticeTaskSelect;

const sessionForPracticePlanSelect = {
  id: true,
  candidateId: true,
  targetRole: true,
  category: true,
  difficulty: true,
  duration: true,
  totalQuestions: true,
  completedAt: true,
  status: true,
  candidate: {
    select: {
      fullName: true,
      candidateProfile: {
        select: {
          education: true,
          experienceLevel: true,
          skills: true,
          resumeSummary: true,
          targetCompany: true,
        },
      },
    },
  },
  template: {
    select: {
      interviewType: true,
    },
  },
  evaluation: {
    select: {
      id: true,
      percentage: true,
      overallScore: true,
      ruleBasedScore: true,
      aiScore: true,
      weaknesses: true,
      suggestions: true,
      improvementAreas: true,
      questionScores: true,
      status: true,
    },
  },
  feedbackReports: {
    select: {
      id: true,
      weaknessesText: true,
      suggestionsText: true,
      questionFeedback: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'desc' },
    take: 1,
  },
} satisfies Prisma.InterviewSessionSelect;

export type PracticeTaskRecord = Prisma.PracticeTaskGetPayload<{
  select: typeof practiceTaskSelect;
}>;

export type SessionForPracticePlanRecord = Prisma.InterviewSessionGetPayload<{
  select: typeof sessionForPracticePlanSelect;
}>;

export type CommunicationFeedbackForPracticePlanRecord = {
  clarityScore: number;
  structureScore: number;
  confidenceScore: number;
  concisenessScore: number;
  overallCommunicationScore: number;
  improvementAreas: unknown;
  explanation: string;
};

export class PracticePlanRepository {
  async findSessionForPracticePlan(sessionId: string): Promise<SessionForPracticePlanRecord | null> {
    return prisma.interviewSession.findUnique({
      where: { id: sessionId },
      select: sessionForPracticePlanSelect,
    });
  }

  async listTasksByCandidate(candidateId: string): Promise<PracticeTaskRecord[]> {
    return prisma.practiceTask.findMany({
      where: { candidateId },
      orderBy: [{ status: 'asc' }, { priority: 'desc' }, { dueDate: 'asc' }, { createdAt: 'desc' }],
      select: practiceTaskSelect,
    });
  }

  async listTasksBySession(sessionId: string): Promise<PracticeTaskRecord[]> {
    return prisma.practiceTask.findMany({
      where: { sessionId },
      orderBy: [{ priority: 'desc' }, { createdAt: 'asc' }],
      select: practiceTaskSelect,
    });
  }

  async findTaskById(taskId: string): Promise<PracticeTaskRecord | null> {
    return prisma.practiceTask.findUnique({
      where: { id: taskId },
      select: practiceTaskSelect,
    });
  }

  async findTaskBySessionAndTitle(sessionId: string, title: string): Promise<PracticeTaskRecord | null> {
    return prisma.practiceTask.findFirst({
      where: { sessionId, title },
      select: practiceTaskSelect,
    });
  }

  async findLatestCommunicationFeedback(data: {
    candidateId: string;
    targetRole: string;
    interviewType: string;
    difficulty: DifficultyLevel;
  }): Promise<CommunicationFeedbackForPracticePlanRecord | null> {
    try {
      const rows = await prisma.$queryRaw<CommunicationFeedbackForPracticePlanRecord[]>`
        SELECT
          "clarityScore",
          "structureScore",
          "confidenceScore",
          "concisenessScore",
          "overallCommunicationScore",
          "improvementAreas",
          "explanation"
        FROM "AICommunicationFeedback"
        WHERE "actorId" = ${data.candidateId}::uuid
          AND "targetRole" = ${data.targetRole}
          AND "interviewType" = ${data.interviewType}
          AND "difficulty" = ${data.difficulty}::"DifficultyLevel"
        ORDER BY "createdAt" DESC
        LIMIT 1
      `;

      return rows[0] ?? null;
    } catch {
      return null;
    }
  }

  async createTasks(
    tasks: Array<{
      candidateId: string;
      sessionId: string;
      evaluationId: string;
      title: string;
      description: string;
      category: string;
      targetRole: string;
      priority: PracticeTaskPriority;
      dueDate: Date;
    }>,
  ): Promise<PracticeTaskRecord[]> {
    return prisma.$transaction(
      tasks.map((task) =>
        prisma.practiceTask.create({
          data: task,
          select: practiceTaskSelect,
        }),
      ),
    );
  }

  async createTask(data: {
    candidateId: string;
    sessionId: string;
    evaluationId: string;
    title: string;
    description: string;
    category: string;
    targetRole: string;
    priority: PracticeTaskPriority;
    dueDate: Date;
  }): Promise<PracticeTaskRecord> {
    return prisma.practiceTask.create({
      data,
      select: practiceTaskSelect,
    });
  }

  async updateTask(
    taskId: string,
    data: {
      status?: PracticeTaskStatus;
      dueDate?: Date | null;
      completedAt?: Date | null;
    },
  ): Promise<PracticeTaskRecord> {
    return prisma.practiceTask.update({
      where: { id: taskId },
      data,
      select: practiceTaskSelect,
    });
  }
}

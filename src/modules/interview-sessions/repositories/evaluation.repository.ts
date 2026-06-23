import { prisma } from '../../../database/prisma.js';
import type { Prisma } from '../../../generated/prisma/client.js';

const evaluationSelect = {
  id: true,
  sessionId: true,
  candidateId: true,
  totalScore: true,
  maxScore: true,
  percentage: true,
  strengths: true,
  weaknesses: true,
  suggestions: true,
  status: true,
  evaluatedAt: true,
  questionScores: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.EvaluationSelect;

const sessionForEvaluationSelect = {
  id: true,
  candidateId: true,
  status: true,
  totalQuestions: true,
  template: {
    select: {
      questions: {
        orderBy: { order: 'asc' },
        select: {
          order: true,
          question: {
            select: {
              id: true,
              title: true,
              questionText: true,
              expectedAnswer: true,
              keywords: true,
              status: true,
              deletedAt: true,
            },
          },
        },
      },
    },
  },
  responses: {
    where: {
      status: 'SUBMITTED',
    },
    select: {
      questionId: true,
      answerText: true,
      timeTakenSeconds: true,
    },
  },
  evaluation: {
    select: evaluationSelect,
  },
} satisfies Prisma.InterviewSessionSelect;

export type EvaluationRecord = Prisma.EvaluationGetPayload<{
  select: typeof evaluationSelect;
}>;

export type SessionForEvaluationRecord = Prisma.InterviewSessionGetPayload<{
  select: typeof sessionForEvaluationSelect;
}>;

export class EvaluationRepository {
  async findSessionForEvaluation(sessionId: string): Promise<SessionForEvaluationRecord | null> {
    return prisma.interviewSession.findUnique({
      where: { id: sessionId },
      select: sessionForEvaluationSelect,
    });
  }

  async findBySessionId(sessionId: string): Promise<EvaluationRecord | null> {
    return prisma.evaluation.findUnique({
      where: { sessionId },
      select: evaluationSelect,
    });
  }

  async upsertEvaluation(data: {
    sessionId: string;
    candidateId: string;
    totalScore: number;
    maxScore: number;
    percentage: number;
    strengths: string[];
    weaknesses: string[];
    suggestions: string[];
    questionScores: Prisma.InputJsonValue;
  }): Promise<EvaluationRecord> {
    const now = new Date();

    return prisma.evaluation.upsert({
      where: { sessionId: data.sessionId },
      create: {
        sessionId: data.sessionId,
        candidateId: data.candidateId,
        status: 'RULE_BASED_COMPLETED',
        totalScore: data.totalScore,
        maxScore: data.maxScore,
        percentage: data.percentage,
        overallScore: data.percentage,
        ruleBasedScore: data.percentage,
        scoringMethod: 'RULE_BASED',
        strengths: data.strengths,
        weaknesses: data.weaknesses,
        improvementAreas: data.weaknesses,
        suggestions: data.suggestions,
        questionScores: data.questionScores,
        evaluatedAt: now,
        generatedAt: now,
        finalizedAt: now,
      },
      update: {
        status: 'RULE_BASED_COMPLETED',
        totalScore: data.totalScore,
        maxScore: data.maxScore,
        percentage: data.percentage,
        overallScore: data.percentage,
        ruleBasedScore: data.percentage,
        scoringMethod: 'RULE_BASED',
        strengths: data.strengths,
        weaknesses: data.weaknesses,
        improvementAreas: data.weaknesses,
        suggestions: data.suggestions,
        questionScores: data.questionScores,
        evaluatedAt: now,
        generatedAt: now,
        finalizedAt: now,
      },
      select: evaluationSelect,
    });
  }
}

import { prisma } from '../../database/prisma.js';
import type { Prisma } from '../../generated/prisma/client.js';
import type { AnswerEvaluationAIOutput } from '../schemas/answer-evaluation.schema.js';

const responseForEvaluationSelect = {
  id: true,
  sessionId: true,
  questionId: true,
  candidateId: true,
  answerText: true,
  status: true,
  question: {
    select: {
      id: true,
      title: true,
      questionText: true,
      expectedAnswer: true,
      keywords: true,
      difficulty: true,
      questionType: true,
    },
  },
} satisfies Prisma.ResponseSelect;

const answerEvaluationSelect = {
  id: true,
  responseId: true,
  sessionId: true,
  questionId: true,
  candidateId: true,
  aiCorrelationId: true,
  deterministicScore: true,
  aiScore: true,
  finalScore: true,
  confidence: true,
  strengths: true,
  weaknesses: true,
  suggestions: true,
  explanation: true,
  criteriaScores: true,
  fallbackUsed: true,
  evaluatedAt: true,
} satisfies Prisma.AIAnswerEvaluationSelect;

export type ResponseForAnswerEvaluationRecord = Prisma.ResponseGetPayload<{
  select: typeof responseForEvaluationSelect;
}>;

export type AIAnswerEvaluationRecord = Prisma.AIAnswerEvaluationGetPayload<{
  select: typeof answerEvaluationSelect;
}>;

export class AnswerEvaluationRepository {
  async findResponseForEvaluation(responseId: string): Promise<ResponseForAnswerEvaluationRecord | null> {
    return prisma.response.findUnique({
      where: { id: responseId },
      select: responseForEvaluationSelect,
    });
  }

  async findByResponseId(responseId: string): Promise<AIAnswerEvaluationRecord | null> {
    return prisma.aIAnswerEvaluation.findUnique({
      where: { responseId },
      select: answerEvaluationSelect,
    });
  }

  async upsertEvaluation(data: {
    responseId: string;
    sessionId: string;
    questionId: string;
    candidateId: string;
    aiCorrelationId: string | null;
    deterministicScore: number;
    aiScore: number | null;
    finalScore: number;
    confidence: number | null;
    output: AnswerEvaluationAIOutput;
    fallbackUsed: boolean;
  }): Promise<AIAnswerEvaluationRecord> {
    const payload = {
      sessionId: data.sessionId,
      questionId: data.questionId,
      candidateId: data.candidateId,
      aiCorrelationId: data.aiCorrelationId,
      deterministicScore: data.deterministicScore,
      aiScore: data.aiScore,
      finalScore: data.finalScore,
      confidence: data.confidence,
      strengths: data.output.strengths,
      weaknesses: data.output.weaknesses,
      suggestions: data.output.suggestions,
      explanation: data.output.explanation,
      criteriaScores: data.output.criteriaScores,
      fallbackUsed: data.fallbackUsed,
      evaluatedAt: new Date(),
    };

    return prisma.aIAnswerEvaluation.upsert({
      where: { responseId: data.responseId },
      create: {
        responseId: data.responseId,
        ...payload,
      },
      update: payload,
      select: answerEvaluationSelect,
    });
  }
}

import { prisma } from '../../../database/prisma.js';
import type { Prisma } from '../../../generated/prisma/client.js';

const feedbackReportSelect = {
  id: true,
  sessionId: true,
  evaluationId: true,
  candidateId: true,
  coachId: true,
  summary: true,
  strengthsText: true,
  weaknessesText: true,
  suggestionsText: true,
  improvementText: true,
  recommendedTopics: true,
  questionFeedback: true,
  coachFeedback: true,
  reviewedAt: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.FeedbackReportSelect;

const sessionForReportSelect = {
  id: true,
  candidateId: true,
  evaluation: {
    select: {
      id: true,
      sessionId: true,
      candidateId: true,
      percentage: true,
      totalScore: true,
      maxScore: true,
      strengths: true,
      weaknesses: true,
      suggestions: true,
      questionScores: true,
      status: true,
      evaluatedAt: true,
    },
  },
  feedbackReports: {
    select: feedbackReportSelect,
    orderBy: { createdAt: 'desc' },
    take: 1,
  },
} satisfies Prisma.InterviewSessionSelect;

export type FeedbackReportRecord = Prisma.FeedbackReportGetPayload<{
  select: typeof feedbackReportSelect;
}>;

export type SessionForReportRecord = Prisma.InterviewSessionGetPayload<{
  select: typeof sessionForReportSelect;
}>;

export class FeedbackReportRepository {
  async findSessionForReport(sessionId: string): Promise<SessionForReportRecord | null> {
    return prisma.interviewSession.findUnique({
      where: { id: sessionId },
      select: sessionForReportSelect,
    });
  }

  async findLatestBySessionId(sessionId: string): Promise<FeedbackReportRecord | null> {
    return prisma.feedbackReport.findFirst({
      where: { sessionId },
      orderBy: { createdAt: 'desc' },
      select: feedbackReportSelect,
    });
  }

  async upsertReport(data: {
    sessionId: string;
    evaluationId: string;
    candidateId: string;
    summary: string;
    strengthsText: string;
    weaknessesText: string;
    suggestionsText: string;
    questionFeedback: Prisma.InputJsonValue;
  }): Promise<FeedbackReportRecord> {
    const existing = await this.findLatestBySessionId(data.sessionId);

    if (existing) {
      return prisma.feedbackReport.update({
        where: { id: existing.id },
        data: {
          evaluationId: data.evaluationId,
          summary: data.summary,
          strengthsText: data.strengthsText,
          weaknessesText: data.weaknessesText,
          suggestionsText: data.suggestionsText,
          improvementText: data.weaknessesText,
          recommendedTopics: data.suggestionsText.split('\n').filter(Boolean),
          questionFeedback: data.questionFeedback,
        },
        select: feedbackReportSelect,
      });
    }

    return prisma.feedbackReport.create({
      data: {
        sessionId: data.sessionId,
        evaluationId: data.evaluationId,
        candidateId: data.candidateId,
        summary: data.summary,
        strengthsText: data.strengthsText,
        weaknessesText: data.weaknessesText,
        suggestionsText: data.suggestionsText,
        improvementText: data.weaknessesText,
        recommendedTopics: data.suggestionsText.split('\n').filter(Boolean),
        questionFeedback: data.questionFeedback,
      },
      select: feedbackReportSelect,
    });
  }
}

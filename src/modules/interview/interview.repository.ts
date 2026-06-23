import { InterviewMode, InterviewStatus, QuestionCategory, QuestionStatus, QuestionType } from '../../generated/prisma/client.js';
import { runInTransaction } from '../../database/transaction.js';
import { prisma } from '../../database/prisma.js';
import { HttpError } from '../../common/http-error.js';
import { httpStatus } from '../../common/http-status.js';
import type {
  AnswerEvaluation,
  GenerateInterviewQuestionsRequest,
  GenerateInterviewQuestionsResponse,
  GeneratedQuestionInput,
  InterviewResultResponse,
  InterviewHistoryItem,
  SubmitAnswerResponse,
} from './interview.types.js';

const INTERVIEW_CREDIT_COST = 50;

export class InterviewRepository {
  async listInterviewHistory(userId: string | null): Promise<InterviewHistoryItem[]> {
    const interviews = await prisma.interview.findMany({
      ...(userId ? { where: { userId } } : {}),
      orderBy: { updatedAt: 'desc' },
      take: 100,
      select: {
        id: true, role: true, experience: true, mode: true, status: true, finalScore: true, createdAt: true, updatedAt: true,
        user: { select: { id: true, fullName: true, email: true } },
        _count: { select: { questions: true } },
        questions: { where: { answer: { not: null } }, select: { id: true } },
      },
    });

    return interviews.map((interview) => ({
      id: interview.id,
      role: interview.role,
      experience: interview.experience,
      mode: interview.mode,
      status: interview.status,
      finalScore: Number(interview.finalScore),
      answeredQuestions: interview.questions.length,
      totalQuestions: interview._count.questions,
      createdAt: interview.createdAt.toISOString(),
      updatedAt: interview.updatedAt.toISOString(),
      candidate: interview.user,
    }));
  }
  async getUserCredits(userId: string): Promise<number | null> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { credits: true },
    });
    return user?.credits ?? null;
  }

  async createInterviewWithQuestions(
    userId: string,
    input: GenerateInterviewQuestionsRequest,
    questions: GeneratedQuestionInput[],
  ): Promise<GenerateInterviewQuestionsResponse> {
    return runInTransaction(async (tx) => {
      const interview = await tx.interview.create({
        data: {
          userId,
          role: input.role,
          experience: input.experience,
          mode: input.mode,
          resumeText: input.resumeText,
        },
        select: { id: true },
      });

      await tx.question.createMany({
        data: questions.map((item, index) => ({
          interviewId: interview.id,
          title: `Interview question ${index + 1}`,
          questionText: item.question,
          category: input.mode === InterviewMode.HR ? QuestionCategory.HR : QuestionCategory.TECHNICAL,
          difficulty: item.difficulty,
          questionType: QuestionType.TEXT,
          timeLimit: item.timeLimit,
          targetRole: input.role,
          status: QuestionStatus.ACTIVE,
          createdById: userId,
        })),
      });

      const creditUpdate = await tx.user.updateMany({
        where: { id: userId, credits: { gte: INTERVIEW_CREDIT_COST } },
        data: { credits: { decrement: INTERVIEW_CREDIT_COST } },
      });

      if (creditUpdate.count !== 1) {
        throw new HttpError(
          httpStatus.PAYMENT_REQUIRED,
          'INTERVIEW_CREDITS_REQUIRED',
          'More credits are required to start the interview.',
        );
      }

      const createdQuestions = await tx.question.findMany({
        where: { interviewId: interview.id },
        orderBy: { createdAt: 'asc' },
        select: { id: true, questionText: true, difficulty: true, timeLimit: true },
      });

      return {
        interviewId: interview.id,
        questions: createdQuestions.map((question) => ({
          id: question.id,
          question: question.questionText,
          difficulty: question.difficulty,
          timeLimit: question.timeLimit ?? 0,
        })),
      };
    });
  }

  findOwnedInterviewForEvaluation(userId: string, interviewId: string) {
    return prisma.interview.findFirst({
      where: { id: interviewId, userId },
      select: {
        id: true,
        role: true,
        experience: true,
        mode: true,
        resumeText: true,
      },
    });
  }

  findInterviewQuestion(interviewId: string, questionId: string) {
    return prisma.question.findFirst({
      where: { id: questionId, interviewId },
      select: { id: true, questionText: true, difficulty: true },
    });
  }

  async saveAnswerEvaluation(
    interviewId: string,
    questionId: string,
    answer: string,
    evaluation: AnswerEvaluation,
  ): Promise<SubmitAnswerResponse> {
    return runInTransaction(async (tx) => {
      const updatedQuestion = await tx.question.update({
        where: { id: questionId },
        data: {
          answer,
          confidenceScore: evaluation.confidence,
          communicationScore: evaluation.communication,
          correctnessScore: evaluation.correctness,
          finalScore: evaluation.finalScore,
          feedback: evaluation.feedback,
        },
        select: {
          id: true,
          answer: true,
          confidenceScore: true,
          communicationScore: true,
          correctnessScore: true,
          finalScore: true,
          feedback: true,
        },
      });

      const [scoreAggregate, answeredCount] = await Promise.all([
        tx.question.aggregate({
          where: { interviewId, answer: { not: null }, finalScore: { not: null } },
          _avg: { finalScore: true },
        }),
        tx.question.count({
          where: { interviewId, answer: { not: null } },
        }),
      ]);
      const interviewFinalScore = Math.round(Number(scoreAggregate._avg.finalScore ?? 0));
      const status = answeredCount === 10 ? InterviewStatus.COMPLETED : InterviewStatus.INCOMPLETE;

      await tx.interview.update({
        where: { id: interviewId },
        data: { finalScore: interviewFinalScore, status },
      });

      return {
        questionPerformance: {
          questionId: updatedQuestion.id,
          answer: updatedQuestion.answer ?? '',
          confidenceScore: Number(updatedQuestion.confidenceScore ?? 0),
          communicationScore: Number(updatedQuestion.communicationScore ?? 0),
          correctnessScore: Number(updatedQuestion.correctnessScore ?? 0),
          finalScore: Number(updatedQuestion.finalScore ?? 0),
          feedback: updatedQuestion.feedback ?? '',
        },
        interviewFinalScore,
        status,
      };
    });
  }

  async getInterviewResult(userId: string | null, interviewId: string): Promise<InterviewResultResponse | null> {
    const interview = await prisma.interview.findFirst({
      where: { id: interviewId, ...(userId ? { userId } : {}) },
      select: {
        id: true,
        role: true,
        experience: true,
        mode: true,
        status: true,
        finalScore: true,
        createdAt: true,
        updatedAt: true,
        questions: {
          orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
          select: {
            id: true,
            questionText: true,
            difficulty: true,
            timeLimit: true,
            answer: true,
            confidenceScore: true,
            communicationScore: true,
            correctnessScore: true,
            finalScore: true,
            feedback: true,
            createdAt: true,
            updatedAt: true,
          },
        },
      },
    });

    if (!interview) return null;

    return {
      id: interview.id,
      role: interview.role,
      experience: interview.experience,
      mode: interview.mode,
      status: interview.status,
      finalScore: Number(interview.finalScore),
      createdAt: interview.createdAt.toISOString(),
      updatedAt: interview.updatedAt.toISOString(),
      questions: interview.questions.map((question) => ({
        id: question.id,
        question: question.questionText,
        difficulty: question.difficulty,
        timeLimit: question.timeLimit ?? 0,
        answer: question.answer,
        confidenceScore: question.confidenceScore === null ? null : Number(question.confidenceScore),
        communicationScore: question.communicationScore === null ? null : Number(question.communicationScore),
        correctnessScore: question.correctnessScore === null ? null : Number(question.correctnessScore),
        finalScore: question.finalScore === null ? null : Number(question.finalScore),
        feedback: question.feedback,
        createdAt: question.createdAt.toISOString(),
        updatedAt: question.updatedAt.toISOString(),
      })),
    };
  }
}

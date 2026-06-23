import { DifficultyLevel, UserRole } from '../../generated/prisma/client.js';
import { hasUserAccess } from '../../auth/role-access.js';
import { AIService } from '../../ai/services/ai.service.js';
import { env } from '../../config/env.js';
import { HttpError } from '../../common/http-error.js';
import { httpStatus } from '../../common/http-status.js';
import { InterviewRepository } from './interview.repository.js';
import { interviewQuestionGenerationPrompt, interviewResumeAnalysisPrompt, submitAnswerEvaluationPrompt } from './interview.prompts.js';
import {
  generatedInterviewQuestionsSchema,
  interviewQuestionAIInputSchema,
  interviewResumeAIInputSchema,
  interviewResumeContextSchema,
  answerEvaluationInputSchema,
  answerEvaluationOutputSchema,
} from './interview.validation.js';
import type {
  GenerateInterviewQuestionsRequest,
  GenerateInterviewQuestionsResponse,
  GeneratedQuestionInput,
  InterviewResumeContext,
  InterviewResultResponse,
  InterviewHistoryItem,
  SubmitAnswerRequest,
  SubmitAnswerResponse,
  AnswerEvaluation,
} from './interview.types.js';

const REQUIRED_CREDITS = 50;

export class InterviewService {
  constructor(
    private readonly repository = new InterviewRepository(),
    private readonly aiService = new AIService(),
  ) {}

  async listInterviewHistory(userId: string, userRole: UserRole): Promise<InterviewHistoryItem[]> {
    this.assertCandidate(userRole);
    return this.repository.listInterviewHistory(userRole === UserRole.CONTENT_ADMIN ? null : userId);
  }

  async generateQuestions(
    userId: string,
    userRole: UserRole,
    input: GenerateInterviewQuestionsRequest,
  ): Promise<GenerateInterviewQuestionsResponse> {
    if (!hasUserAccess(userRole)) {
      throw new HttpError(httpStatus.FORBIDDEN, 'INTERVIEW_FORBIDDEN', 'Only candidates can start an interview.');
    }

    this.assertAIConfigured();

    const credits = await this.repository.getUserCredits(userId);
    if (credits === null) {
      throw new HttpError(httpStatus.NOT_FOUND, 'USER_NOT_FOUND', 'Authenticated user was not found.');
    }

    if (credits < REQUIRED_CREDITS) {
      throw new HttpError(
        httpStatus.PAYMENT_REQUIRED,
        'INTERVIEW_CREDITS_REQUIRED',
        'More credits are required to start the interview.',
      );
    }

    let questions: GeneratedQuestionInput[];

    try {
      const resumeData = await this.generateResumeData(userId, input);
      const generated = await this.aiService.generateStructuredOutput({
        actorId: userId,
        feature: interviewQuestionGenerationPrompt.feature,
        prompt: interviewQuestionGenerationPrompt,
        input: {
          role: resumeData.role,
          experience: resumeData.experience,
          mode: input.mode,
          resumeData,
        },
        inputSchema: interviewQuestionAIInputSchema,
        outputSchema: generatedInterviewQuestionsSchema,
        businessValidator: (output) => {
          if (output.questions.length !== 10) throw new Error('Exactly 10 questions are required.');
        },
        temperature: 0.2,
      });
      questions = generated.output.questions.map((item, index) => this.withInterviewRules(item.question, index));
    } catch (error) {
      throw new HttpError(
        httpStatus.SERVICE_UNAVAILABLE,
        'INTERVIEW_AI_GENERATION_FAILED',
        'AI failed to generate questions.',
      );
    }

    return this.repository.createInterviewWithQuestions(userId, input, questions);
  }

  async submitAnswer(
    userId: string,
    userRole: UserRole,
    interviewId: string,
    questionId: string,
    input: SubmitAnswerRequest,
  ): Promise<SubmitAnswerResponse> {
    this.assertCandidate(userRole);
    this.assertAIConfigured();
    const interview = await this.repository.findOwnedInterviewForEvaluation(userId, interviewId);
    if (!interview) {
      throw new HttpError(httpStatus.NOT_FOUND, 'INTERVIEW_NOT_FOUND', 'Interview was not found.');
    }

    const question = await this.repository.findInterviewQuestion(interviewId, questionId);
    if (!question) {
      throw new HttpError(httpStatus.NOT_FOUND, 'INTERVIEW_QUESTION_NOT_FOUND', 'Question was not found for this interview.');
    }

    let evaluation: AnswerEvaluation;

    try {
      const result = await this.aiService.generateStructuredOutput({
        actorId: userId,
        feature: submitAnswerEvaluationPrompt.feature,
        prompt: submitAnswerEvaluationPrompt,
        input: {
          interview: {
            role: interview.role,
            experience: interview.experience,
            mode: interview.mode,
            resumeText: interview.resumeText,
          },
          question: {
            text: question.questionText,
            difficulty: question.difficulty,
          },
          answer: input.answer,
        },
        inputSchema: answerEvaluationInputSchema,
        outputSchema: answerEvaluationOutputSchema,
        temperature: 0.1,
      });
      evaluation = result.output;
    } catch (error) {
      throw new HttpError(
        httpStatus.SERVICE_UNAVAILABLE,
        'INTERVIEW_ANSWER_EVALUATION_FAILED',
        'AI failed to evaluate the answer.',
      );
    }

    return this.repository.saveAnswerEvaluation(interviewId, questionId, input.answer, evaluation);
  }

  async getInterviewResult(
    userId: string,
    userRole: UserRole,
    interviewId: string,
  ): Promise<InterviewResultResponse> {
    this.assertCandidate(userRole);
    const result = await this.repository.getInterviewResult(userRole === UserRole.CONTENT_ADMIN ? null : userId, interviewId);
    if (!result) {
      throw new HttpError(httpStatus.NOT_FOUND, 'INTERVIEW_NOT_FOUND', 'Interview was not found.');
    }
    return result;
  }

  private async generateResumeData(
    userId: string,
    input: GenerateInterviewQuestionsRequest,
  ): Promise<InterviewResumeContext> {
    const result = await this.aiService.generateStructuredOutput({
      actorId: userId,
      feature: interviewResumeAnalysisPrompt.feature,
      prompt: interviewResumeAnalysisPrompt,
      input: {
        role: input.role,
        experience: input.experience,
        resumeText: input.resumeText,
      },
      inputSchema: interviewResumeAIInputSchema,
      outputSchema: interviewResumeContextSchema,
      temperature: 0.1,
    });

    return this.keepResumeEvidenceOnly(result.output, input.resumeText);
  }

  private keepResumeEvidenceOnly(context: InterviewResumeContext, resumeText: string): InterviewResumeContext {
    const normalizedResume = this.normalize(resumeText);
    const appearsInResume = (value: string) => normalizedResume.includes(this.normalize(value));

    return {
      ...context,
      projects: context.projects.filter((project) => appearsInResume(project.name)),
      skills: context.skills.filter(appearsInResume),
    };
  }

  private withInterviewRules(question: string, index: number): GeneratedQuestionInput {
    if (index < 2) return { question, difficulty: DifficultyLevel.EASY, timeLimit: 60 };
    if (index < 7) return { question, difficulty: DifficultyLevel.MEDIUM, timeLimit: 90 };
    return { question, difficulty: DifficultyLevel.HARD, timeLimit: 120 };
  }

  private normalize(value: string): string {
    return value.toLowerCase().replace(/[^a-z0-9+#]+/g, ' ').replace(/\s+/g, ' ').trim();
  }

  private assertCandidate(role: UserRole): void {
    if (!hasUserAccess(role)) {
      throw new HttpError(httpStatus.FORBIDDEN, 'INTERVIEW_FORBIDDEN', 'Only candidates can access interviews.');
    }
  }

  private assertAIConfigured(): void {
    if (env.AI_PROVIDER === 'MOCK') {
      throw new HttpError(
        httpStatus.SERVICE_UNAVAILABLE,
        'INTERVIEW_AI_NOT_CONFIGURED',
        'AI interview generation is not configured. Set AI_PROVIDER and a server-side provider API key.',
      );
    }

    if (env.AI_PROVIDER === 'GEMINI' && !env.GEMINI_API_KEY) {
      throw new HttpError(
        httpStatus.SERVICE_UNAVAILABLE,
        'GEMINI_API_KEY_MISSING',
        'Gemini is selected but GEMINI_API_KEY is missing from the backend environment.',
      );
    }

    if (env.AI_PROVIDER === 'OPENAI' && !env.OPENAI_API_KEY) {
      throw new HttpError(
        httpStatus.SERVICE_UNAVAILABLE,
        'OPENAI_API_KEY_MISSING',
        'OpenAI is selected but OPENAI_API_KEY is missing from the backend environment.',
      );
    }

    if (env.AI_MODEL.startsWith('mock-')) {
      throw new HttpError(
        httpStatus.SERVICE_UNAVAILABLE,
        'AI_MODEL_NOT_CONFIGURED',
        'A real AI model must be configured in AI_MODEL before starting an interview.',
      );
    }
  }
}

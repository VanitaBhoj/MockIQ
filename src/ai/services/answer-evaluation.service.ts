import { UserRole } from '../../generated/prisma/client.js';
import { hasUserAccess } from '../../auth/role-access.js';
import { HttpError } from '../../common/http-error.js';
import { httpStatus } from '../../common/http-status.js';
import type {
  AnswerEvaluationCriteriaScoresDto,
  AnswerEvaluationResponseDto,
  EvaluateAnswerRequestDto,
} from '../dto/answer-evaluation.dto.js';
import { answerEvaluationPrompt } from '../prompts/answer-evaluation.prompts.js';
import {
  answerEvaluationInputSchema,
  answerEvaluationOutputSchema,
  type AnswerEvaluationAIInput,
  type AnswerEvaluationAIOutput,
} from '../schemas/answer-evaluation.schema.js';
import {
  AnswerEvaluationRepository,
  type AIAnswerEvaluationRecord,
  type ResponseForAnswerEvaluationRecord,
} from '../repositories/answer-evaluation.repository.js';
import { AIService } from './ai.service.js';
import { AnswerDeterministicScoringService, type DeterministicAnswerScore } from './answer-deterministic-scoring.service.js';

const roundTwo = (value: number): number => Math.round(value * 100) / 100;

const jsonToStrings = (value: unknown): string[] => (Array.isArray(value) ? value.map(String).filter(Boolean) : []);

const toCriteriaScores = (value: unknown): AnswerEvaluationCriteriaScoresDto | null => {
  if (!value || typeof value !== 'object') {
    return null;
  }

  const scores = value as Partial<AnswerEvaluationCriteriaScoresDto>;

  if (
    typeof scores.relevance !== 'number' ||
    typeof scores.technicalAccuracy !== 'number' ||
    typeof scores.completeness !== 'number' ||
    typeof scores.communicationQuality !== 'number' ||
    typeof scores.problemSolving !== 'number' ||
    typeof scores.structure !== 'number'
  ) {
    return null;
  }

  return {
    relevance: scores.relevance,
    technicalAccuracy: scores.technicalAccuracy,
    completeness: scores.completeness,
    communicationQuality: scores.communicationQuality,
    problemSolving: scores.problemSolving,
    structure: scores.structure,
  };
};

const toDto = (record: AIAnswerEvaluationRecord): AnswerEvaluationResponseDto => ({
  id: record.id,
  responseId: record.responseId,
  sessionId: record.sessionId,
  questionId: record.questionId,
  candidateId: record.candidateId,
  score: Number(record.finalScore),
  deterministicScore: Number(record.deterministicScore),
  aiScore: record.aiScore === null ? null : Number(record.aiScore),
  confidence: record.confidence === null ? null : Number(record.confidence),
  strengths: jsonToStrings(record.strengths),
  weaknesses: jsonToStrings(record.weaknesses),
  suggestions: jsonToStrings(record.suggestions),
  explanation: record.explanation,
  criteriaScores: toCriteriaScores(record.criteriaScores),
  fallbackUsed: record.fallbackUsed,
  aiCorrelationId: record.aiCorrelationId,
  evaluatedAt: record.evaluatedAt.toISOString(),
});

export class AnswerEvaluationService {
  constructor(
    private readonly answerEvaluationRepository = new AnswerEvaluationRepository(),
    private readonly deterministicScoringService = new AnswerDeterministicScoringService(),
    private readonly aiService = new AIService(),
  ) {}

  async evaluateAnswer(
    userId: string,
    role: UserRole,
    dto: EvaluateAnswerRequestDto,
  ): Promise<AnswerEvaluationResponseDto> {
    if (!hasUserAccess(role)) {
      throw new HttpError(httpStatus.FORBIDDEN, 'ANSWER_EVALUATION_FORBIDDEN', 'Only candidates can evaluate their own answers.');
    }

    const response = await this.answerEvaluationRepository.findResponseForEvaluation(dto.responseId);

    if (!response) {
      throw new HttpError(httpStatus.NOT_FOUND, 'RESPONSE_NOT_FOUND', 'Candidate response was not found.');
    }

    if (response.candidateId !== userId) {
      throw new HttpError(httpStatus.FORBIDDEN, 'RESPONSE_OWNERSHIP_REQUIRED', 'Candidates can evaluate only their own answers.');
    }

    if (response.status !== 'SUBMITTED') {
      throw new HttpError(httpStatus.BAD_REQUEST, 'ANSWER_NOT_SUBMITTED', 'Only submitted answers can be evaluated.');
    }

    const existing = await this.answerEvaluationRepository.findByResponseId(response.id);

    if (existing && !dto.reEvaluate) {
      return toDto(existing);
    }

    const deterministic = this.deterministicScoringService.scoreResponse(response);
    const fallbackOutput = this.buildDeterministicFallbackOutput(deterministic);
    const input = this.buildAIInput(response, deterministic);
    const aiResult = await this.aiService.generateStructuredOutput({
      actorId: userId,
      feature: answerEvaluationPrompt.feature,
      prompt: answerEvaluationPrompt,
      input,
      inputSchema: answerEvaluationInputSchema,
      outputSchema: answerEvaluationOutputSchema,
      fallbackOutput,
      businessValidator: this.validateAIOutput,
      fallbackBusinessValidator: this.validateAIOutput,
    });
    const aiScore = aiResult.fallbackUsed ? null : aiResult.output.score;
    const confidence = aiResult.fallbackUsed ? null : aiResult.output.confidence;
    const finalScore = this.mergeScores(deterministic.score, aiScore);
    const stored = await this.answerEvaluationRepository.upsertEvaluation({
      responseId: response.id,
      sessionId: response.sessionId,
      questionId: response.questionId,
      candidateId: response.candidateId,
      aiCorrelationId: aiResult.correlationId,
      deterministicScore: deterministic.score,
      aiScore,
      finalScore,
      confidence,
      output: {
        ...aiResult.output,
        score: aiScore ?? deterministic.score,
      },
      fallbackUsed: aiResult.fallbackUsed,
    });

    return toDto(stored);
  }

  private buildAIInput(
    response: ResponseForAnswerEvaluationRecord,
    deterministic: DeterministicAnswerScore,
  ): AnswerEvaluationAIInput {
    return {
      question: {
        id: response.question.id,
        title: response.question.title,
        questionText: response.question.questionText,
        expectedAnswer: response.question.expectedAnswer,
        keywords: response.question.keywords,
        difficulty: response.question.difficulty,
        questionType: response.question.questionType,
      },
      candidateAnswer: response.answerText,
      deterministicScore: deterministic.score,
      deterministicComponents: deterministic.components,
    };
  }

  private buildDeterministicFallbackOutput(deterministic: DeterministicAnswerScore): AnswerEvaluationAIOutput {
    return {
      score: deterministic.score,
      confidence: 0,
      strengths: deterministic.strengths,
      weaknesses: deterministic.weaknesses,
      suggestions: deterministic.suggestions,
      explanation: `${deterministic.explanation} AI evaluation was unavailable, so deterministic scoring was used only.`,
      criteriaScores: {
        relevance: this.componentPercentage(deterministic, 'expectedAnswerRelevance'),
        technicalAccuracy: this.componentPercentage(deterministic, 'keywordMatch'),
        completeness: this.componentPercentage(deterministic, 'answerCompleteness'),
        communicationQuality: this.componentPercentage(deterministic, 'lengthAppropriateness'),
        problemSolving: this.componentPercentage(deterministic, 'expectedAnswerRelevance'),
        structure: this.componentPercentage(deterministic, 'lengthAppropriateness'),
      },
    };
  }

  private componentPercentage(deterministic: DeterministicAnswerScore, name: string): number {
    const component = deterministic.components.find((item) => item.name === name);

    if (!component || component.maxScore <= 0) {
      return 0;
    }

    return roundTwo((component.score / component.maxScore) * 100);
  }

  private validateAIOutput(output: AnswerEvaluationAIOutput): void {
    const criteriaValues = Object.values(output.criteriaScores);
    const criteriaAverage = criteriaValues.reduce((sum, value) => sum + value, 0) / criteriaValues.length;

    if (Math.abs(criteriaAverage - output.score) > 35) {
      throw new Error('AI score is not reasonably aligned with criteria scores.');
    }
  }

  private mergeScores(deterministicScore: number, aiScore: number | null): number {
    if (aiScore === null) {
      return deterministicScore;
    }

    return roundTwo(deterministicScore * 0.7 + aiScore * 0.3);
  }
}

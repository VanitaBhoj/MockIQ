import type {
  CommunicationFeedbackRequestDto,
  CommunicationFeedbackResponseDto,
} from '../dto/communication-feedback.dto.js';
import { communicationFeedbackPrompt } from '../prompts/communication-feedback.prompts.js';
import {
  communicationFeedbackInputSchema,
  communicationFeedbackOutputSchema,
  type CommunicationFeedbackAIInput,
  type CommunicationFeedbackAIOutput,
} from '../schemas/communication-feedback.schema.js';
import { AIService } from './ai.service.js';

const round = (value: number): number => Math.round(value);
const clampScore = (value: number): number => Math.min(100, Math.max(0, round(value)));

const average = (values: number[]): number => clampScore(values.reduce((sum, value) => sum + value, 0) / values.length);

const words = (text: string): string[] => text.trim().split(/\s+/).filter(Boolean);

const countMatches = (text: string, patterns: RegExp[]): number =>
  patterns.reduce((count, pattern) => count + (pattern.test(text) ? 1 : 0), 0);

export class CommunicationFeedbackService {
  constructor(private readonly aiService = new AIService()) {}

  async analyzeCommunication(
    actorId: string | undefined,
    dto: CommunicationFeedbackRequestDto,
  ): Promise<CommunicationFeedbackResponseDto> {
    const input: CommunicationFeedbackAIInput = {
      questionText: dto.questionText,
      candidateAnswer: dto.candidateAnswer,
      interviewType: dto.interviewType,
      difficultyLevel: dto.difficultyLevel as CommunicationFeedbackAIInput['difficultyLevel'],
      targetRole: dto.targetRole,
    };

    const aiResult = await this.aiService.generateStructuredOutput({
      feature: communicationFeedbackPrompt.feature,
      prompt: communicationFeedbackPrompt,
      input,
      inputSchema: communicationFeedbackInputSchema,
      outputSchema: communicationFeedbackOutputSchema,
      fallbackOutput: () => this.buildDeterministicFallbackOutput(input),
      businessValidator: this.validateOutput,
      fallbackBusinessValidator: this.validateOutput,
      temperature: 0.2,
      ...(actorId ? { actorId } : {}),
    });

    return {
      ...aiResult.output,
      aiMetadata: {
        model: aiResult.model,
        promptVersion: aiResult.promptVersion,
        timestamp: new Date().toISOString(),
        confidence: clampScore(aiResult.output.confidenceScore) / 100,
        correlationId: aiResult.correlationId,
        fallbackUsed: aiResult.fallbackUsed,
      },
    };
  }

  private buildDeterministicFallbackOutput(input: CommunicationFeedbackAIInput): CommunicationFeedbackAIOutput {
    const answer = input.candidateAnswer.trim();
    const answerWords = words(answer);
    const wordCount = answerWords.length;
    const paragraphs = answer.split(/\n\s*\n/).map((item) => item.trim()).filter(Boolean).length;
    const sentenceCount = Math.max(answer.split(/[.!?]+/).map((item) => item.trim()).filter(Boolean).length, 1);
    const averageSentenceLength = wordCount / sentenceCount;
    const lowerAnswer = answer.toLowerCase();
    const hasExamples = /\b(for example|for instance|in my project|when i|i used|i built|i handled)\b/i.test(answer);
    const structureSignals = countMatches(lowerAnswer, [
      /\b(first|second|third|finally|next|then)\b/i,
      /\b(situation|task|action|result)\b/i,
      /\b(problem|approach|solution|impact)\b/i,
      /(^|\n)\s*[-*]/,
      /\d+\./,
    ]);
    const fillerCount = (lowerAnswer.match(/\b(um|uh|basically|actually|like|you know|sort of|kind of)\b/g) ?? []).length;
    const assertiveSignals = countMatches(lowerAnswer, [
      /\bi (built|led|created|implemented|improved|resolved|delivered|designed)\b/i,
      /\bthe result\b/i,
      /\bimpact\b/i,
      /\bmeasured\b/i,
    ]);

    const clarityScore = clampScore(45 + Math.min(sentenceCount, 6) * 6 + (hasExamples ? 12 : 0) - fillerCount * 4);
    const structureScore = clampScore(35 + Math.min(structureSignals, 4) * 14 + (paragraphs > 1 ? 8 : 0));
    const confidenceScore = clampScore(50 + Math.min(assertiveSignals, 4) * 10 - fillerCount * 5);
    const concisenessScore = this.scoreConciseness(wordCount, averageSentenceLength);
    const overallCommunicationScore = average([clarityScore, structureScore, confidenceScore, concisenessScore]);

    return {
      clarityScore,
      structureScore,
      confidenceScore,
      concisenessScore,
      overallCommunicationScore,
      strengths: this.buildStrengths({ clarityScore, structureScore, confidenceScore, concisenessScore, hasExamples }),
      improvementAreas: this.buildImprovementAreas({ wordCount, structureScore, confidenceScore, concisenessScore }),
      rewrittenAnswerSuggestion: this.buildRewriteSuggestion(input, answer, structureSignals),
      explanation:
        'AI feedback was unavailable, so deterministic communication hints were generated from answer length, sentence shape, structure markers, examples, and filler-word signals. This feedback is for coaching only and is not a hiring eligibility signal.',
    };
  }

  private scoreConciseness(wordCount: number, averageSentenceLength: number): number {
    let score = 85;

    if (wordCount < 30) {
      score -= 25;
    } else if (wordCount > 220) {
      score -= Math.min(35, (wordCount - 220) / 8);
    }

    if (averageSentenceLength > 28) {
      score -= 15;
    }

    return clampScore(score);
  }

  private buildStrengths(scores: {
    clarityScore: number;
    structureScore: number;
    confidenceScore: number;
    concisenessScore: number;
    hasExamples: boolean;
  }): string[] {
    const strengths: string[] = [];

    if (scores.clarityScore >= 70) {
      strengths.push('The answer is generally understandable and easy to follow.');
    }

    if (scores.structureScore >= 70) {
      strengths.push('The answer uses visible structure or sequencing.');
    }

    if (scores.confidenceScore >= 70) {
      strengths.push('The wording sounds direct and ownership-oriented.');
    }

    if (scores.concisenessScore >= 70) {
      strengths.push('The answer is reasonably concise for interview delivery.');
    }

    if (scores.hasExamples) {
      strengths.push('The answer includes concrete example-based language.');
    }

    return strengths.length > 0 ? strengths.slice(0, 4) : ['The answer provides a starting point that can be refined into a clearer response.'];
  }

  private buildImprovementAreas(scores: {
    wordCount: number;
    structureScore: number;
    confidenceScore: number;
    concisenessScore: number;
  }): string[] {
    const improvements: string[] = [];

    if (scores.structureScore < 70) {
      improvements.push('Organize the answer with a brief setup, key actions, and result.');
    }

    if (scores.confidenceScore < 70) {
      improvements.push('Use more direct ownership language and reduce hesitant phrasing.');
    }

    if (scores.concisenessScore < 70) {
      improvements.push(scores.wordCount < 30 ? 'Add enough detail to support the point.' : 'Trim repeated details and keep sentences shorter.');
    }

    if (improvements.length === 0) {
      improvements.push('Add a measurable outcome or clearer closing sentence to make the response stronger.');
    }

    return improvements.slice(0, 4);
  }

  private buildRewriteSuggestion(
    input: CommunicationFeedbackAIInput,
    answer: string,
    structureSignals: number,
  ): string {
    if (structureSignals > 0 && words(answer).length <= 180 && answer.length >= 20) {
      return answer;
    }

    return `For the ${input.targetRole} ${input.interviewType} question, I would answer with a clear setup, the actions I took, and the result. ${answer} I would close by briefly connecting the example back to the role and the value delivered.`;
  }

  private validateOutput(output: CommunicationFeedbackAIOutput): void {
    const expectedOverall = average([
      output.clarityScore,
      output.structureScore,
      output.confidenceScore,
      output.concisenessScore,
    ]);

    if (Math.abs(expectedOverall - output.overallCommunicationScore) > 3) {
      throw new Error('Overall communication score must align with the communication criteria average.');
    }

    const restrictedDecisionLanguage =
      /\b(should|should not|must|must not|is|is not|looks|seems)\s+(be\s+)?(hired|rejected|shortlisted|selected|eligible|ineligible)\b|\b(pass|fail)\s+(the\s+)?(interview|candidate|screen|round)\b|\b(hiring|selection)\s+(decision|recommendation|eligibility)\b/i;
    const combinedFeedback = [
      ...output.strengths,
      ...output.improvementAreas,
      output.rewrittenAnswerSuggestion,
      output.explanation,
    ].join(' ');

    if (restrictedDecisionLanguage.test(combinedFeedback)) {
      throw new Error('Communication feedback must not include hiring eligibility language.');
    }
  }
}

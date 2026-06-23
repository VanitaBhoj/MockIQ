import type { EvaluationComponentScoreDto } from '../../modules/interview-sessions/dto/evaluation.dto.js';
import type { ResponseForAnswerEvaluationRecord } from '../repositories/answer-evaluation.repository.js';

export type DeterministicAnswerScore = {
  score: number;
  components: EvaluationComponentScoreDto[];
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  explanation: string;
};

const normalizeWords = (text: string): string[] =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2);

const clamp = (value: number, min: number, max: number): number => Math.max(min, Math.min(max, value));

const roundTwo = (value: number): number => Math.round(value * 100) / 100;

export class AnswerDeterministicScoringService {
  scoreResponse(response: ResponseForAnswerEvaluationRecord): DeterministicAnswerScore {
    const answerText = response.answerText;
    const answerWords = normalizeWords(answerText);
    const expectedWords = normalizeWords(response.question.expectedAnswer ?? '');
    const keywordScores: number[] = response.question.keywords.map((keyword) =>
      answerText.toLowerCase().includes(keyword.toLowerCase()) ? 1 : 0,
    );
    const keywordMatchRatio =
      keywordScores.length > 0 ? keywordScores.reduce((sum, score) => sum + score, 0) / keywordScores.length : 0;
    const expectedOverlapRatio = this.calculateOverlapRatio(answerWords, expectedWords);
    const completenessScore = clamp(answerWords.length / 80, 0, 1) * 20;
    const keywordScore = keywordMatchRatio * 25;
    const relevanceScore = expectedWords.length > 0 ? expectedOverlapRatio * 25 : keywordMatchRatio * 25;
    const lengthScore = this.scoreLength(answerWords.length);
    const submissionScore = response.status === 'SUBMITTED' ? 15 : 0;
    const components = [
      {
        name: 'answerCompleteness',
        score: roundTwo(completenessScore),
        maxScore: 20,
        reason:
          answerWords.length >= 80
            ? 'Answer is sufficiently detailed.'
            : 'Answer is short and may need more supporting detail.',
      },
      {
        name: 'keywordMatch',
        score: roundTwo(keywordScore),
        maxScore: 25,
        reason:
          keywordMatchRatio >= 0.7
            ? 'Answer covers most expected keywords.'
            : 'Answer misses several expected keywords.',
      },
      {
        name: 'expectedAnswerRelevance',
        score: roundTwo(relevanceScore),
        maxScore: 25,
        reason:
          relevanceScore >= 17.5
            ? 'Answer is relevant to the expected answer.'
            : 'Answer has limited overlap with the expected answer.',
      },
      {
        name: 'lengthAppropriateness',
        score: roundTwo(lengthScore),
        maxScore: 15,
        reason:
          lengthScore >= 12
            ? 'Answer length is appropriate.'
            : 'Answer length is either too brief or too long for a focused interview response.',
      },
      {
        name: 'submissionCompletion',
        score: submissionScore,
        maxScore: 15,
        reason: response.status === 'SUBMITTED' ? 'Final answer was submitted.' : 'Final answer was not submitted.',
      },
    ];
    const score = roundTwo(components.reduce((sum, component) => sum + component.score, 0));

    return {
      score,
      components,
      strengths: this.buildStrengths(score, components),
      weaknesses: this.buildWeaknesses(score, components),
      suggestions: this.buildSuggestions(score, components),
      explanation: `Deterministic score is ${score}/100 based on completeness, keyword match, relevance, length, and submission status.`,
    };
  }

  private calculateOverlapRatio(answerWords: string[], expectedWords: string[]): number {
    if (expectedWords.length === 0) {
      return 0;
    }

    const answerSet = new Set(answerWords);
    const expectedSet = new Set(expectedWords);
    const overlap = [...expectedSet].filter((word) => answerSet.has(word)).length;

    return overlap / expectedSet.size;
  }

  private scoreLength(wordCount: number): number {
    if (wordCount >= 40 && wordCount <= 180) {
      return 15;
    }

    if (wordCount >= 20 && wordCount < 40) {
      return 10;
    }

    if (wordCount > 180 && wordCount <= 260) {
      return 10;
    }

    return wordCount > 0 ? 5 : 0;
  }

  private buildStrengths(score: number, components: EvaluationComponentScoreDto[]): string[] {
    const strengths = [];

    if (score >= 75) {
      strengths.push('Strong answer according to deterministic scoring rules.');
    }

    if (components.some((component) => component.name === 'keywordMatch' && component.score >= 18)) {
      strengths.push('Good coverage of expected keywords.');
    }

    if (components.some((component) => component.name === 'submissionCompletion' && component.score === 15)) {
      strengths.push('Final answer was submitted successfully.');
    }

    return strengths.length > 0 ? strengths : ['Answer was evaluated with deterministic scoring rules.'];
  }

  private buildWeaknesses(score: number, components: EvaluationComponentScoreDto[]): string[] {
    const weaknesses = [];

    if (score < 60) {
      weaknesses.push('Score is below the recommended practice threshold.');
    }

    if (components.some((component) => component.name === 'answerCompleteness' && component.score < 12)) {
      weaknesses.push('Answer needs more detail and structure.');
    }

    if (components.some((component) => component.name === 'expectedAnswerRelevance' && component.score < 15)) {
      weaknesses.push('Answer does not sufficiently match the expected answer points.');
    }

    return weaknesses.length > 0 ? weaknesses : ['No major deterministic weaknesses detected.'];
  }

  private buildSuggestions(score: number, components: EvaluationComponentScoreDto[]): string[] {
    const suggestions = ['Use concrete examples and mention tradeoffs where relevant.'];

    if (score < 70) {
      suggestions.push('Review expected keywords and answer with a clear beginning, middle, and conclusion.');
    }

    if (components.some((component) => component.name === 'lengthAppropriateness' && component.score < 12)) {
      suggestions.push('Aim for focused answers of roughly 40 to 180 words for text responses.');
    }

    return suggestions;
  }
}

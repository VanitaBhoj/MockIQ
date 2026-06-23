import type { QuestionEvaluationDto } from '../dto/evaluation.dto.js';
import type { SessionForEvaluationRecord } from '../repositories/evaluation.repository.js';

type SubmittedResponse = SessionForEvaluationRecord['responses'][number];
type TemplateQuestion = NonNullable<SessionForEvaluationRecord['template']>['questions'][number];

const normalizeWords = (text: string): string[] =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2);

const clamp = (value: number, min: number, max: number): number => Math.max(min, Math.min(max, value));

const roundTwo = (value: number): number => Math.round(value * 100) / 100;

export type ScoringResult = {
  totalScore: number;
  maxScore: number;
  percentage: number;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  questionScores: QuestionEvaluationDto[];
};

export class EvaluationScoringService {
  scoreSession(session: SessionForEvaluationRecord): ScoringResult {
    const responsesByQuestion = new Map(session.responses.map((response) => [response.questionId, response]));
    const activeQuestions =
      session.template?.questions.filter(
        (templateQuestion) => templateQuestion.question.status === 'ACTIVE' && !templateQuestion.question.deletedAt,
      ) ?? [];

    const questionScores = activeQuestions.map((templateQuestion) =>
      this.scoreQuestion(templateQuestion, responsesByQuestion.get(templateQuestion.question.id)),
    );
    const totalScore = roundTwo(questionScores.reduce((sum, question) => sum + question.score, 0));
    const maxScore = questionScores.reduce((sum, question) => sum + question.maxScore, 0);
    const percentage = maxScore > 0 ? roundTwo((totalScore / maxScore) * 100) : 0;

    return {
      totalScore,
      maxScore,
      percentage,
      strengths: this.buildStrengths(questionScores, percentage),
      weaknesses: this.buildWeaknesses(questionScores, percentage),
      suggestions: this.buildSuggestions(questionScores, percentage),
      questionScores,
    };
  }

  private scoreQuestion(templateQuestion: TemplateQuestion, response?: SubmittedResponse): QuestionEvaluationDto {
    const answerText = response?.answerText ?? '';
    const answerWords = normalizeWords(answerText);
    const expectedWords = normalizeWords(templateQuestion.question.expectedAnswer ?? '');
    const keywordScores: number[] = templateQuestion.question.keywords.map((keyword) =>
      answerText.toLowerCase().includes(keyword.toLowerCase()) ? 1 : 0,
    );
    const keywordMatchRatio =
      keywordScores.length > 0 ? keywordScores.reduce((sum, score) => sum + score, 0) / keywordScores.length : 0;
    const expectedOverlapRatio = this.calculateOverlapRatio(answerWords, expectedWords);
    const completenessScore = clamp(answerWords.length / 80, 0, 1) * 20;
    const keywordScore = keywordMatchRatio * 25;
    const relevanceScore = expectedWords.length > 0 ? expectedOverlapRatio * 25 : keywordMatchRatio * 25;
    const lengthScore = this.scoreLength(answerWords.length);
    const submissionScore = response ? 15 : 0;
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
        reason: response ? 'Final answer was submitted.' : 'Final answer was not submitted.',
      },
    ];
    const score = roundTwo(components.reduce((sum, component) => sum + component.score, 0));

    return {
      questionId: templateQuestion.question.id,
      questionTitle: templateQuestion.question.title,
      order: templateQuestion.order,
      score,
      maxScore: 100,
      percentage: score,
      components,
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

  private buildStrengths(questionScores: QuestionEvaluationDto[], percentage: number): string[] {
    const strengths = [];

    if (percentage >= 75) {
      strengths.push('Strong overall interview performance.');
    }

    if (questionScores.some((question) => question.components.find((component) => component.name === 'keywordMatch' && component.score >= 18))) {
      strengths.push('Good coverage of expected keywords.');
    }

    if (questionScores.some((question) => question.components.find((component) => component.name === 'submissionCompletion' && component.score === 15))) {
      strengths.push('Submitted final answers for evaluated questions.');
    }

    return strengths.length > 0 ? strengths : ['Completed the interview evaluation workflow.'];
  }

  private buildWeaknesses(questionScores: QuestionEvaluationDto[], percentage: number): string[] {
    const weaknesses = [];

    if (percentage < 60) {
      weaknesses.push('Overall score is below the recommended practice threshold.');
    }

    if (questionScores.some((question) => question.components.find((component) => component.name === 'answerCompleteness' && component.score < 12))) {
      weaknesses.push('Some answers need more detail and structure.');
    }

    if (questionScores.some((question) => question.components.find((component) => component.name === 'expectedAnswerRelevance' && component.score < 15))) {
      weaknesses.push('Some answers do not sufficiently match the expected answer points.');
    }

    return weaknesses.length > 0 ? weaknesses : ['No major weaknesses detected by the deterministic scoring rules.'];
  }

  private buildSuggestions(questionScores: QuestionEvaluationDto[], percentage: number): string[] {
    const suggestions = ['Use concrete examples and mention tradeoffs where relevant.'];

    if (percentage < 70) {
      suggestions.push('Review expected keywords and practice answering with a clear beginning, middle, and conclusion.');
    }

    if (questionScores.some((question) => question.components.find((component) => component.name === 'lengthAppropriateness' && component.score < 12))) {
      suggestions.push('Aim for focused answers of roughly 40 to 180 words for text responses.');
    }

    return suggestions;
  }
}

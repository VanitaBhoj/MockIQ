import { DifficultyLevel, QuestionCategory, QuestionType, UserRole } from '../../generated/prisma/client.js';
import { hasUserAccess } from '../../auth/role-access.js';
import { HttpError } from '../../common/http-error.js';
import { httpStatus } from '../../common/http-status.js';
import type {
  AdaptiveQuestionRequestDto,
  AdaptiveQuestionResponseDto,
  GeneratedInterviewQuestionDto,
} from '../dto/adaptive-question.dto.js';
import { adaptiveQuestionGenerationPrompt } from '../prompts/adaptive-question.prompts.js';
import { adaptiveQuestionOutputSchema, type AdaptiveQuestionAIOutput } from '../schemas/adaptive-question.schema.js';
import { AIService } from './ai.service.js';
import {
  AdaptiveQuestionRepository,
  type AdaptiveQuestionBankRecord,
} from '../repositories/adaptive-question.repository.js';
import { z } from 'zod';

type AdaptiveAIInput = {
  resumeContext: {
    role: string;
    experience: string;
    projects: Array<{ name: string; description: string; techStack: string[] }>;
    skills: string[];
  };
  request: {
    targetRole: string;
    interviewType: string;
    difficulty: DifficultyLevel;
    category: QuestionCategory;
    questionType: QuestionType;
    questionCount: number;
  };
};

const adaptiveAIInputSchema: z.ZodType<AdaptiveAIInput> = z.object({
  resumeContext: z.object({
    role: z.string(),
    experience: z.string(),
    projects: z.array(z.object({
      name: z.string(),
      description: z.string(),
      techStack: z.array(z.string()),
    })),
    skills: z.array(z.string()),
  }),
  request: z.object({
    targetRole: z.string(),
    interviewType: z.string(),
    difficulty: z.enum(DifficultyLevel),
    category: z.enum(QuestionCategory),
    questionType: z.enum(QuestionType),
    questionCount: z.number().int().min(1).max(10),
  }),
});

const normalizeText = (value: string): string => value.trim().toLowerCase().replace(/\s+/g, ' ');

export class AdaptiveQuestionGenerationService {
  constructor(
    private readonly adaptiveRepository = new AdaptiveQuestionRepository(),
    private readonly aiService = new AIService(),
  ) {}

  async generateQuestions(
    candidateId: string,
    role: UserRole,
    dto: AdaptiveQuestionRequestDto,
  ): Promise<AdaptiveQuestionResponseDto> {
    if (!hasUserAccess(role)) {
      throw new HttpError(httpStatus.FORBIDDEN, 'ADAPTIVE_QUESTIONS_FORBIDDEN', 'Only candidates can generate adaptive questions.');
    }

    const candidate = await this.adaptiveRepository.getCandidateContext(candidateId);

    if (!candidate) {
      throw new HttpError(httpStatus.NOT_FOUND, 'CANDIDATE_NOT_FOUND', 'Candidate was not found.');
    }

    const resolved = this.resolveRequest(dto);
    const questionBankQuestions: AdaptiveQuestionBankRecord[] = [];
    const fallbackOutput = this.buildResumeFallbackOutput(dto, resolved);
    const input = this.buildAIInput(resolved, dto);
    const aiResult = await this.aiService.generateStructuredOutput({
      actorId: candidateId,
      feature: adaptiveQuestionGenerationPrompt.feature,
      prompt: adaptiveQuestionGenerationPrompt,
      input,
      inputSchema: adaptiveAIInputSchema,
      outputSchema: adaptiveQuestionOutputSchema,
      fallbackOutput,
      businessValidator: (output) => {
        this.validateGeneratedQuestions(output, {
          questionCount: resolved.questionCount,
          difficulty: resolved.difficulty,
          category: resolved.category,
          questionType: resolved.questionType,
          existingQuestions: questionBankQuestions,
          preventQuestionBankDuplicates: true,
          resumeEvidence: [
            ...dto.resumeContext.projects.map((project) => project.name),
            ...Object.values(dto.resumeContext.skills).flat(),
          ],
        });
      },
      fallbackBusinessValidator: (output) => {
        this.validateFallbackQuestions(output);
      },
    });

    return {
      questions: aiResult.output.questions,
      source: aiResult.fallbackUsed ? 'RESUME_FALLBACK' : 'AI',
      correlationId: aiResult.correlationId,
      promptVersion: aiResult.promptVersion,
    };
  }

  private resolveRequest(dto: AdaptiveQuestionRequestDto) {
    const targetRole = dto.resumeContext.role;
    const interviewType = dto.interviewType ?? 'Technical Interview';

    if (!targetRole) {
      throw new HttpError(httpStatus.BAD_REQUEST, 'TARGET_ROLE_REQUIRED', 'Target role is required.');
    }

    if (!interviewType) {
      throw new HttpError(httpStatus.BAD_REQUEST, 'INTERVIEW_TYPE_REQUIRED', 'Interview type is required.');
    }

    return {
      targetRole,
      interviewType,
      difficulty: dto.difficulty,
      category: dto.category ?? this.categoryFromInterviewType(interviewType),
      questionType: dto.questionType ?? QuestionType.TEXT,
      questionCount: dto.questionCount ?? 5,
    };
  }

  private buildAIInput(
    request: ReturnType<AdaptiveQuestionGenerationService['resolveRequest']>,
    dto: AdaptiveQuestionRequestDto,
  ): AdaptiveAIInput {
    const resumeSkills = Object.values(dto.resumeContext.skills).flat();

    return {
      resumeContext: {
        role: dto.resumeContext.role,
        experience: dto.resumeContext.experience,
        projects: dto.resumeContext.projects,
        skills: resumeSkills,
      },
      request,
    };
  }

  private buildResumeFallbackOutput(
    dto: AdaptiveQuestionRequestDto,
    request: ReturnType<AdaptiveQuestionGenerationService['resolveRequest']>,
  ): AdaptiveQuestionAIOutput {
    const skills = Object.values(dto.resumeContext.skills).flat();
    const evidence = [
      ...dto.resumeContext.projects.map((project) => ({ kind: 'project', label: project.name })),
      ...skills.map((skill) => ({ kind: 'skill', label: skill })),
    ];
    const angles = [
      'design decisions',
      'implementation challenges',
      'tradeoffs and outcomes',
      'testing strategy',
      'performance considerations',
      'debugging approach',
      'security considerations',
      'scalability decisions',
      'lessons learned',
      'future improvements',
    ];

    return {
      questions: Array.from({ length: request.questionCount }, (_, index) => {
        const item = evidence[index % evidence.length];
        const angle = angles[Math.floor(index / evidence.length) % angles.length];
        const isProject = item?.kind === 'project';
        const label = item?.label ?? dto.resumeContext.role;

        return {
          title: `${label}: ${angle}`,
          questionText: isProject
            ? `In your resume project ${label}, explain the ${angle} and what you personally contributed.`
            : `Your resume mentions ${label}. Explain how you used it, focusing on ${angle}.`,
          category: request.category,
          subCategory: label,
          difficulty: request.difficulty,
          questionType: request.questionType,
          expectedAnswer: `A grounded explanation based on the candidate's stated experience with ${label}, including decisions, actions, and outcomes.`,
          keywords: [label],
          tags: [dto.resumeContext.role, label],
          targetedWeakAreas: [label],
          adaptationReason: `Generated only from the ${isProject ? 'project' : 'skill'} "${label}" extracted from the uploaded resume.`,
        };
      }),
    };
  }

  private validateGeneratedQuestions(
    output: AdaptiveQuestionAIOutput,
    rules: {
      questionCount: number;
      difficulty: DifficultyLevel;
      category: QuestionCategory;
      questionType: QuestionType;
      existingQuestions: AdaptiveQuestionBankRecord[];
      preventQuestionBankDuplicates: boolean;
      resumeEvidence: string[];
    },
  ): void {
    if (output.questions.length !== rules.questionCount) {
      throw new Error(`AI returned ${output.questions.length} questions; expected ${rules.questionCount}.`);
    }

    const existingTitles = new Set(rules.existingQuestions.map((question) => normalizeText(question.title)));
    const existingTexts = new Set(rules.existingQuestions.map((question) => normalizeText(question.questionText)));
    const seenTitles = new Set<string>();
    const seenTexts = new Set<string>();

    for (const question of output.questions) {
      this.validateQuestionShape(question, rules);

      const title = normalizeText(question.title);
      const text = normalizeText(question.questionText);

      if (!rules.resumeEvidence.some((item) => text.includes(normalizeText(item)))) {
        throw new Error('Generated question is not grounded in an extracted resume project or skill.');
      }

      if (seenTitles.has(title) || seenTexts.has(text)) {
        throw new Error('AI returned duplicate questions.');
      }

      if (rules.preventQuestionBankDuplicates && (existingTitles.has(title) || existingTexts.has(text))) {
        throw new Error('AI returned a duplicate of an existing Question Bank question.');
      }

      seenTitles.add(title);
      seenTexts.add(text);
    }
  }

  private validateQuestionShape(
    question: GeneratedInterviewQuestionDto,
    rules: {
      difficulty: DifficultyLevel;
      category: QuestionCategory;
      questionType: QuestionType;
    },
  ): void {
    if (question.difficulty !== rules.difficulty) {
      throw new Error('Generated question difficulty does not match the request.');
    }

    if (question.category !== rules.category) {
      throw new Error('Generated question category does not match the request.');
    }

    if (question.questionType !== rules.questionType) {
      throw new Error('Generated question type does not match the request.');
    }
  }

  private validateFallbackQuestions(output: AdaptiveQuestionAIOutput): void {
    if (output.questions.length === 0) {
      throw new Error('Question Bank fallback did not return any questions.');
    }

    const seenTitles = new Set<string>();
    const seenTexts = new Set<string>();

    for (const question of output.questions) {
      const title = normalizeText(question.title);
      const text = normalizeText(question.questionText);

      if (seenTitles.has(title) || seenTexts.has(text)) {
        throw new Error('Question Bank fallback returned duplicate questions.');
      }

      seenTitles.add(title);
      seenTexts.add(text);
    }
  }

  private categoryFromInterviewType(interviewType: string): QuestionCategory {
    const normalized = interviewType.toLowerCase();

    if (normalized.includes('behavior')) {
      return QuestionCategory.BEHAVIORAL;
    }

    if (normalized.includes('hr')) {
      return QuestionCategory.HR;
    }

    if (normalized.includes('aptitude')) {
      return QuestionCategory.APTITUDE;
    }

    if (normalized.includes('system')) {
      return QuestionCategory.SYSTEM_DESIGN;
    }

    return QuestionCategory.TECHNICAL;
  }
}

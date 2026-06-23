import { AuditAction, EvaluationStatus, PracticeTaskPriority, UserRole } from '../../generated/prisma/client.js';
import { hasUserAccess } from '../../auth/role-access.js';
import { AuditRepository } from '../../auth/repositories/audit.repository.js';
import type { AuthContext } from '../../auth/types/auth.types.js';
import { HttpError } from '../../common/http-error.js';
import { httpStatus } from '../../common/http-status.js';
import { NotificationService } from '../../modules/notifications/services/notification.service.js';
import {
  PracticePlanRepository,
  type CommunicationFeedbackForPracticePlanRecord,
  type PracticeTaskRecord,
  type SessionForPracticePlanRecord,
} from '../../modules/practice-plan/repositories/practice-plan.repository.js';
import type {
  AIPracticePlanResponseDto,
  GenerateAIPracticePlanRequestDto,
} from '../dto/ai-practice-plan.dto.js';
import { aiPracticePlanPrompt } from '../prompts/ai-practice-plan.prompts.js';
import {
  aiPracticePlanInputSchema,
  aiPracticePlanOutputSchema,
  type AIPracticePlanInput,
  type AIPracticePlanOutput,
} from '../schemas/ai-practice-plan.schema.js';
import { AIService } from './ai.service.js';

const completedEvaluationStatuses = new Set<EvaluationStatus>([
  EvaluationStatus.RULE_BASED_COMPLETED,
  EvaluationStatus.AI_COMPLETED,
  EvaluationStatus.FINALIZED,
]);

const priorityToEnum = {
  Low: PracticeTaskPriority.LOW,
  Medium: PracticeTaskPriority.MEDIUM,
  High: PracticeTaskPriority.HIGH,
} satisfies Record<AIPracticePlanOutput['tasks'][number]['priority'], PracticeTaskPriority>;

const truncate = (value: string, maxLength: number): string =>
  value.length <= maxLength ? value : `${value.slice(0, maxLength - 3)}...`;

const jsonToStrings = (value: unknown): string[] => (Array.isArray(value) ? value.map(String).filter(Boolean) : []);

const normalize = (value: string): string => value.trim().toLowerCase().replace(/\s+/g, ' ');

const decimalToNumber = (value: unknown): number | null => {
  if (value === null || value === undefined) {
    return null;
  }

  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? numberValue : null;
};

const calculateDueDate = (dueInDays: number): Date => new Date(Date.now() + dueInDays * 24 * 60 * 60 * 1000);

export class AIPracticePlanGenerationService {
  constructor(
    private readonly practicePlanRepository = new PracticePlanRepository(),
    private readonly aiService = new AIService(),
    private readonly auditRepository = new AuditRepository(),
    private readonly notificationService = new NotificationService(),
  ) {}

  async generatePracticePlan(
    sessionId: string,
    userId: string,
    role: UserRole,
    dto: GenerateAIPracticePlanRequestDto,
    context: AuthContext,
  ): Promise<AIPracticePlanResponseDto> {
    if (!hasUserAccess(role)) {
      throw new HttpError(httpStatus.FORBIDDEN, 'AI_PRACTICE_PLAN_FORBIDDEN', 'Only candidates can generate AI practice plans.');
    }

    const session = await this.practicePlanRepository.findSessionForPracticePlan(sessionId);

    if (!session) {
      throw new HttpError(httpStatus.NOT_FOUND, 'SESSION_NOT_FOUND', 'Interview session was not found.');
    }

    if (session.candidateId !== userId) {
      throw new HttpError(httpStatus.FORBIDDEN, 'SESSION_OWNERSHIP_REQUIRED', 'Candidates can generate plans only for their own sessions.');
    }

    if (!session.evaluation || !completedEvaluationStatuses.has(session.evaluation.status)) {
      throw new HttpError(
        httpStatus.BAD_REQUEST,
        'COMPLETED_EVALUATION_REQUIRED',
        'AI practice plan generation requires a completed evaluation.',
      );
    }

    const existingTasks = await this.practicePlanRepository.listTasksBySession(session.id);

    if (existingTasks.length > 0 && !dto.regenerate) {
      throw new HttpError(
        httpStatus.CONFLICT,
        'PRACTICE_TASKS_ALREADY_EXIST',
        'Practice tasks already exist for this session. Pass regenerate=true to create another AI-generated set.',
      );
    }

    const allowedWeaknesses = this.extractAllowedWeaknesses(session);

    if (allowedWeaknesses.length === 0) {
      throw new HttpError(
        httpStatus.BAD_REQUEST,
        'NO_REAL_WEAKNESSES_FOUND',
        'AI practice tasks require at least one real weakness from the completed evaluation.',
      );
    }

    const interviewType = session.template?.interviewType ?? session.category;
    const communicationFeedback = await this.practicePlanRepository.findLatestCommunicationFeedback({
      candidateId: session.candidateId,
      targetRole: session.targetRole,
      interviewType,
      difficulty: session.difficulty,
    });
    const input = this.buildAIInput(session, allowedWeaknesses, communicationFeedback, interviewType);
    const aiResult = await this.aiService.generateStructuredOutput({
      actorId: userId,
      feature: aiPracticePlanPrompt.feature,
      prompt: aiPracticePlanPrompt,
      input,
      inputSchema: aiPracticePlanInputSchema,
      outputSchema: aiPracticePlanOutputSchema,
      fallbackOutput: () => this.buildDeterministicFallbackOutput(input),
      businessValidator: (output) => this.validateOutput(output, allowedWeaknesses),
      fallbackBusinessValidator: (output) => this.validateOutput(output, allowedWeaknesses),
      temperature: 0.25,
    });
    const savedTasks = await this.savePracticeTasks(session, aiResult.output);
    const confidence = this.estimateConfidence(aiResult.output, aiResult.fallbackUsed);

    await this.auditRepository.create({
      actorId: userId,
      action: AuditAction.CREATE,
      entityType: 'PracticeTask',
      entityId: session.id,
      description: 'AI practice plan generated from completed evaluation weaknesses',
      metadata: {
        sessionId: session.id,
        evaluationId: session.evaluation.id,
        aiCorrelationId: aiResult.correlationId,
        promptVersion: aiResult.promptVersion,
        model: aiResult.model,
        confidence,
        fallbackUsed: aiResult.fallbackUsed,
        generatedTaskCount: savedTasks.length,
        regenerate: dto.regenerate === true,
      },
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });

    await this.notificationService.notifyPracticePlanGenerated({
      userId,
      sessionId: session.id,
      taskCount: savedTasks.length,
    });

    return {
      summary: aiResult.output.summary,
      tasks: aiResult.output.tasks.map((task, index) => this.toResponseTask(task, savedTasks[index])),
      aiMetadata: {
        model: aiResult.model,
        promptVersion: aiResult.promptVersion,
        timestamp: new Date().toISOString(),
        confidence,
        correlationId: aiResult.correlationId,
        fallbackUsed: aiResult.fallbackUsed,
      },
    };
  }

  private buildAIInput(
    session: SessionForPracticePlanRecord,
    allowedWeaknesses: string[],
    communicationFeedback: CommunicationFeedbackForPracticePlanRecord | null,
    interviewType: string,
  ): AIPracticePlanInput {
    const profile = session.candidate.candidateProfile;
    const evaluation = session.evaluation;

    if (!evaluation) {
      throw new Error('Evaluation is required to build AI practice-plan input.');
    }

    return {
      candidateProfile: {
        fullName: session.candidate.fullName,
        education: profile?.education ?? null,
        experienceLevel: profile?.experienceLevel ?? null,
        skills: profile?.skills ?? [],
        resumeSummary: profile?.resumeSummary ?? null,
        targetCompany: profile?.targetCompany ?? null,
      },
      session: {
        id: session.id,
        targetRole: session.targetRole,
        interviewType,
        difficulty: session.difficulty,
        duration: session.duration,
        totalQuestions: session.totalQuestions,
        completedAt: session.completedAt?.toISOString() ?? null,
      },
      evaluation: {
        id: evaluation.id,
        status: evaluation.status,
        percentage: decimalToNumber(evaluation.percentage),
        overallScore: decimalToNumber(evaluation.overallScore),
        ruleBasedScore: decimalToNumber(evaluation.ruleBasedScore),
        aiScore: decimalToNumber(evaluation.aiScore),
        questionScores: evaluation.questionScores,
        weaknesses: allowedWeaknesses,
        suggestions: jsonToStrings(evaluation.suggestions),
        improvementAreas: jsonToStrings(evaluation.improvementAreas),
      },
      communicationFeedback: communicationFeedback
        ? {
            clarityScore: communicationFeedback.clarityScore,
            structureScore: communicationFeedback.structureScore,
            confidenceScore: communicationFeedback.confidenceScore,
            concisenessScore: communicationFeedback.concisenessScore,
            overallCommunicationScore: communicationFeedback.overallCommunicationScore,
            improvementAreas: jsonToStrings(communicationFeedback.improvementAreas),
            explanation: communicationFeedback.explanation,
          }
        : null,
      allowedWeaknesses,
    };
  }

  private extractAllowedWeaknesses(session: SessionForPracticePlanRecord): string[] {
    const evaluation = session.evaluation;

    if (!evaluation) {
      return [];
    }

    const latestReport = session.feedbackReports[0];
    const weaknessItems = [
      ...jsonToStrings(evaluation.weaknesses),
      ...jsonToStrings(evaluation.improvementAreas),
      ...(latestReport?.weaknessesText
        ?.split('\n')
        .map((item) => item.trim())
        .filter(Boolean) ?? []),
    ];
    const unique = new Map<string, string>();

    for (const weakness of weaknessItems) {
      const trimmed = weakness.trim();

      if (trimmed.length >= 3) {
        unique.set(normalize(trimmed), trimmed);
      }
    }

    return [...unique.values()].slice(0, 12);
  }

  private buildDeterministicFallbackOutput(input: AIPracticePlanInput): AIPracticePlanOutput {
    const evaluationPercentage = input.evaluation.percentage ?? 0;
    const tasks = input.allowedWeaknesses.slice(0, 6).map((weakness, index) => {
      const priority = this.priorityForWeakness(evaluationPercentage, index, input.communicationFeedback?.overallCommunicationScore ?? null);
      const dueInDays = priority === 'High' ? 3 : priority === 'Medium' ? 7 : 14;
      const category = this.inferCategory(weakness, input.communicationFeedback?.improvementAreas ?? []);

      return {
        title: truncate(`Practice ${category.toLowerCase()}: ${weakness}`, 180),
        description: `Create and rehearse one improved ${input.session.interviewType} answer for ${input.session.targetRole} that directly addresses this weak area: ${weakness}. Use a clear setup, two or three concrete points, and a brief closing result.`,
        category,
        priority,
        estimatedTimeMinutes: priority === 'High' ? 45 : priority === 'Medium' ? 35 : 25,
        dueInDays,
        reason: `Based on real evaluation weakness: "${weakness}".`,
      };
    });

    return {
      summary:
        'AI generation was unavailable, so this deterministic practice plan was created only from completed evaluation weaknesses and available communication feedback.',
      tasks,
    };
  }

  private priorityForWeakness(
    evaluationPercentage: number,
    index: number,
    communicationScore: number | null,
  ): AIPracticePlanOutput['tasks'][number]['priority'] {
    if (evaluationPercentage < 60 || index < 2 || (communicationScore !== null && communicationScore < 60)) {
      return 'High';
    }

    if (evaluationPercentage < 80 || index < 5) {
      return 'Medium';
    }

    return 'Low';
  }

  private inferCategory(weakness: string, communicationAreas: string[]): string {
    const lower = `${weakness} ${communicationAreas.join(' ')}`.toLowerCase();

    if (lower.includes('communication') || lower.includes('structure') || lower.includes('confidence') || lower.includes('concise')) {
      return 'Communication';
    }

    if (lower.includes('keyword') || lower.includes('concept')) {
      return 'Concept Coverage';
    }

    if (lower.includes('example') || lower.includes('project')) {
      return 'Examples';
    }

    if (lower.includes('complete') || lower.includes('detail')) {
      return 'Answer Completeness';
    }

    return 'Interview Practice';
  }

  private validateOutput(output: AIPracticePlanOutput, allowedWeaknesses: string[]): void {
    const normalizedWeaknesses = allowedWeaknesses.map(normalize);
    const seenTitles = new Set<string>();
    const restrictedDecisionLanguage =
      /\b(should|should not|must|must not|is|is not|looks|seems)\s+(be\s+)?(hired|rejected|shortlisted|selected|eligible|ineligible)\b|\b(pass|fail)\s+(the\s+)?(interview|candidate|screen|round)\b|\b(hiring|selection)\s+(decision|recommendation|eligibility)\b/i;
    const fakeRoadmapLanguage = /\b(certification|certificate|roadmap milestone|promotion|job offer|guaranteed|guarantee)\b/i;

    for (const task of output.tasks) {
      const title = normalize(task.title);

      if (seenTitles.has(title)) {
        throw new Error('AI practice plan returned duplicate task titles.');
      }

      seenTitles.add(title);

      const reason = normalize(task.reason);
      const citesRealWeakness = normalizedWeaknesses.some((weakness) => reason.includes(`"${weakness}"`) || reason.includes(weakness));

      if (!citesRealWeakness) {
        throw new Error('Every practice task reason must cite a real evaluation weakness.');
      }

      const combined = `${task.title} ${task.description} ${task.reason}`;

      if (restrictedDecisionLanguage.test(combined)) {
        throw new Error('Practice plan must not include hiring eligibility language.');
      }

      if (fakeRoadmapLanguage.test(combined)) {
        throw new Error('Practice plan must not generate fake roadmap data.');
      }
    }
  }

  private async savePracticeTasks(
    session: SessionForPracticePlanRecord,
    output: AIPracticePlanOutput,
  ): Promise<PracticeTaskRecord[]> {
    if (!session.evaluation) {
      throw new Error('Evaluation is required to save AI practice tasks.');
    }

    return this.practicePlanRepository.createTasks(
      output.tasks.map((task) => ({
        candidateId: session.candidateId,
        sessionId: session.id,
        evaluationId: session.evaluation!.id,
        title: task.title,
        description: task.description,
        category: task.category,
        targetRole: session.targetRole,
        priority: priorityToEnum[task.priority],
        dueDate: calculateDueDate(task.dueInDays),
      })),
    );
  }

  private estimateConfidence(output: AIPracticePlanOutput, fallbackUsed: boolean): number {
    if (fallbackUsed) {
      return 0.55;
    }

    return Math.min(0.95, Math.round((0.72 + output.tasks.length * 0.03) * 100) / 100);
  }

  private toResponseTask(
    task: AIPracticePlanOutput['tasks'][number],
    savedTask: PracticeTaskRecord | undefined,
  ): AIPracticePlanResponseDto['tasks'][number] {
    if (!savedTask) {
      throw new Error('Saved practice task is missing for AI practice-plan response.');
    }

    return {
      id: savedTask.id,
      title: task.title,
      description: task.description,
      category: task.category,
      priority: task.priority,
      estimatedTimeMinutes: task.estimatedTimeMinutes,
      dueInDays: task.dueInDays,
      reason: task.reason,
      savedPracticeTask: {
        id: savedTask.id,
        priority: savedTask.priority,
        dueDate: savedTask.dueDate?.toISOString() ?? null,
      },
    };
  }
}

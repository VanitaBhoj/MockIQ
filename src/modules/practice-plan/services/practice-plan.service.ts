import { AuditAction, PracticeTaskPriority, PracticeTaskStatus, UserRole } from '../../../generated/prisma/client.js';
import { hasUserAccess } from '../../../auth/role-access.js';
import { AuditRepository } from '../../../auth/repositories/audit.repository.js';
import type { AuthContext } from '../../../auth/types/auth.types.js';
import { HttpError } from '../../../common/http-error.js';
import { httpStatus } from '../../../common/http-status.js';
import { NotificationService } from '../../notifications/services/notification.service.js';
import type { PracticePlanDto, PracticeTaskDto, UpdatePracticeTaskDto } from '../dto/practice-plan.dto.js';
import {
  PracticePlanRepository,
  type PracticeTaskRecord,
  type SessionForPracticePlanRecord,
} from '../repositories/practice-plan.repository.js';

type QuestionFeedbackInput = {
  questionId?: string;
  questionTitle?: string;
  order?: number;
  score?: number;
  maxScore?: number;
  percentage?: number;
  feedback?: string;
};

type GeneratedTaskInput = {
  title: string;
  description: string;
  category: string;
  priority: PracticeTaskPriority;
  dueDate: Date;
};

const jsonToStrings = (value: unknown): string[] => (Array.isArray(value) ? value.map(String).filter(Boolean) : []);

const splitLines = (text: string | null): string[] =>
  text
    ?.split('\n')
    .map((line) => line.trim())
    .filter(Boolean) ?? [];

const asQuestionFeedback = (value: unknown): QuestionFeedbackInput[] =>
  Array.isArray(value) ? (value as QuestionFeedbackInput[]) : [];

const truncate = (value: string, maxLength: number): string =>
  value.length <= maxLength ? value : `${value.slice(0, maxLength - 3)}...`;

const toTaskDto = (task: PracticeTaskRecord): PracticeTaskDto => ({
  id: task.id,
  candidateId: task.candidateId,
  sessionId: task.sessionId,
  title: task.title,
  description: task.description,
  category: task.category,
  priority: task.priority,
  status: task.status,
  dueDate: task.dueDate?.toISOString() ?? null,
  completedAt: task.completedAt?.toISOString() ?? null,
  createdAt: task.createdAt.toISOString(),
  updatedAt: task.updatedAt.toISOString(),
});

const toPracticePlanDto = (tasks: PracticeTaskRecord[]): PracticePlanDto => {
  const completedTasks = tasks.filter((task) => task.status === PracticeTaskStatus.COMPLETED).length;
  const inProgressTasks = tasks.filter((task) => task.status === PracticeTaskStatus.IN_PROGRESS).length;
  const pendingTasks = tasks.filter((task) => task.status === PracticeTaskStatus.PENDING).length;
  const totalTasks = tasks.length;

  return {
    progress: {
      totalTasks,
      pendingTasks,
      inProgressTasks,
      completedTasks,
      progressPercentage: totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100),
    },
    tasks: tasks.map(toTaskDto),
  };
};

export class PracticePlanService {
  constructor(
    private readonly practicePlanRepository = new PracticePlanRepository(),
    private readonly auditRepository = new AuditRepository(),
    private readonly notificationService = new NotificationService(),
  ) {}

  async generatePracticePlan(
    sessionId: string,
    userId: string,
    role: UserRole,
    context: AuthContext,
  ): Promise<PracticePlanDto> {
    const session = await this.getCandidateOwnedSession(sessionId, userId, role);

    if (!session.evaluation) {
      throw new HttpError(httpStatus.BAD_REQUEST, 'EVALUATION_REQUIRED', 'Practice plan cannot be generated before evaluation exists.');
    }

    const taskInputs = this.buildTaskInputs(session);

    if (taskInputs.length === 0) {
      throw new HttpError(
        httpStatus.BAD_REQUEST,
        'NO_WEAK_AREAS_FOUND',
        'Practice tasks require at least one real weakness from the evaluation or feedback report.',
      );
    }

    for (const taskInput of taskInputs) {
      const existing = await this.practicePlanRepository.findTaskBySessionAndTitle(session.id, taskInput.title);

      if (!existing) {
        await this.practicePlanRepository.createTask({
          candidateId: session.candidateId,
          sessionId: session.id,
          evaluationId: session.evaluation.id,
          targetRole: session.targetRole,
          ...taskInput,
        });
      }
    }

    const tasks = await this.practicePlanRepository.listTasksBySession(session.id);

    await this.auditRepository.create({
      actorId: userId,
      action: AuditAction.CREATE,
      entityType: 'PracticeTask',
      entityId: session.id,
      description: 'Practice plan generated from evaluation weaknesses',
      metadata: {
        sessionId,
        evaluationId: session.evaluation.id,
        generatedTaskCount: tasks.length,
      },
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });

    await this.notificationService.notifyPracticePlanGenerated({
      userId,
      sessionId,
      taskCount: tasks.length,
    });

    return toPracticePlanDto(tasks);
  }

  async getPracticePlan(userId: string, role: UserRole): Promise<PracticePlanDto> {
    if (!hasUserAccess(role)) {
      throw new HttpError(httpStatus.FORBIDDEN, 'PRACTICE_PLAN_FORBIDDEN', 'Only candidates can view their practice plan.');
    }

    const tasks = await this.practicePlanRepository.listTasksByCandidate(userId);
    return toPracticePlanDto(tasks);
  }

  async updateTask(
    taskId: string,
    userId: string,
    role: UserRole,
    dto: UpdatePracticeTaskDto,
    context: AuthContext,
  ): Promise<PracticeTaskDto> {
    if (!hasUserAccess(role)) {
      throw new HttpError(httpStatus.FORBIDDEN, 'PRACTICE_TASK_FORBIDDEN', 'Only candidates can update practice tasks.');
    }

    const task = await this.practicePlanRepository.findTaskById(taskId);

    if (!task) {
      throw new HttpError(httpStatus.NOT_FOUND, 'PRACTICE_TASK_NOT_FOUND', 'Practice task was not found.');
    }

    if (task.candidateId !== userId) {
      throw new HttpError(httpStatus.FORBIDDEN, 'PRACTICE_TASK_OWNERSHIP_REQUIRED', 'Candidates can only update their own tasks.');
    }

    const nextStatus = dto.status ?? task.status;
    const updatedTask = await this.practicePlanRepository.updateTask(taskId, {
      ...(dto.status ? { status: dto.status } : {}),
      ...(Object.prototype.hasOwnProperty.call(dto, 'dueDate') ? { dueDate: dto.dueDate ?? null } : {}),
      completedAt:
        nextStatus === PracticeTaskStatus.COMPLETED
          ? (task.completedAt ?? new Date())
          : dto.status && dto.status !== PracticeTaskStatus.COMPLETED
            ? null
            : task.completedAt,
    });

    await this.auditRepository.create({
      actorId: userId,
      action: AuditAction.UPDATE,
      entityType: 'PracticeTask',
      entityId: updatedTask.id,
      description: 'Practice task updated',
      metadata: {
        sessionId: updatedTask.sessionId,
        status: updatedTask.status,
      },
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });

    if (task.status !== PracticeTaskStatus.COMPLETED && updatedTask.status === PracticeTaskStatus.COMPLETED) {
      await this.notificationService.notifyPracticeTaskCompleted({
        userId,
        taskId: updatedTask.id,
        title: updatedTask.title,
      });
    }

    return toTaskDto(updatedTask);
  }

  private async getCandidateOwnedSession(
    sessionId: string,
    userId: string,
    role: UserRole,
  ): Promise<SessionForPracticePlanRecord> {
    if (!hasUserAccess(role)) {
      throw new HttpError(httpStatus.FORBIDDEN, 'PRACTICE_PLAN_FORBIDDEN', 'Only candidates can generate practice plans.');
    }

    const session = await this.practicePlanRepository.findSessionForPracticePlan(sessionId);

    if (!session) {
      throw new HttpError(httpStatus.NOT_FOUND, 'SESSION_NOT_FOUND', 'Interview session was not found.');
    }

    if (session.candidateId !== userId) {
      throw new HttpError(httpStatus.FORBIDDEN, 'SESSION_OWNERSHIP_REQUIRED', 'Candidates can only generate plans for their own sessions.');
    }

    return session;
  }

  private buildTaskInputs(session: SessionForPracticePlanRecord): GeneratedTaskInput[] {
    const evaluation = session.evaluation;

    if (!evaluation) {
      return [];
    }

    const latestReport = session.feedbackReports[0];
    const weaknessItems = [
      ...jsonToStrings(evaluation.weaknesses),
      ...splitLines(latestReport?.weaknessesText ?? null),
    ];
    const suggestions = [
      ...jsonToStrings(evaluation.suggestions),
      ...splitLines(latestReport?.suggestionsText ?? null),
    ];
    const questionFeedback = [
      ...asQuestionFeedback(evaluation.questionScores),
      ...asQuestionFeedback(latestReport?.questionFeedback),
    ];

    const uniqueWeaknesses = [...new Set(weaknessItems.map((item) => item.trim()).filter(Boolean))];
    const tasks = uniqueWeaknesses.map((weakness, index) =>
      this.buildWeaknessTask(weakness, suggestions[index] ?? suggestions[0], Number(evaluation.percentage ?? 0), index),
    );

    const lowQuestionTasks = questionFeedback
      .filter((question) => this.getQuestionPercentage(question) < 75)
      .map((question) => this.buildQuestionTask(question));

    const uniqueTasks = new Map<string, GeneratedTaskInput>();

    for (const task of [...tasks, ...lowQuestionTasks]) {
      uniqueTasks.set(task.title.toLowerCase(), task);
    }

    return [...uniqueTasks.values()].slice(0, 8);
  }

  private buildWeaknessTask(
    weakness: string,
    suggestion: string | undefined,
    evaluationPercentage: number,
    index: number,
  ): GeneratedTaskInput {
    const category = this.inferCategory(weakness);
    const priority = evaluationPercentage < 60 || index < 2 ? PracticeTaskPriority.HIGH : PracticeTaskPriority.MEDIUM;

    return {
      title: truncate(`Improve ${category.toLowerCase()}: ${weakness}`, 180),
      description: suggestion
        ? `Weak area: ${weakness}. Practice focus: ${suggestion}.`
        : `Weak area: ${weakness}. Practice a clearer answer with concrete examples and expected interview keywords.`,
      category,
      priority,
      dueDate: this.calculateDueDate(priority),
    };
  }

  private buildQuestionTask(question: QuestionFeedbackInput): GeneratedTaskInput {
    const percentage = this.getQuestionPercentage(question);
    const priority =
      percentage < 50 ? PracticeTaskPriority.HIGH : percentage < 75 ? PracticeTaskPriority.MEDIUM : PracticeTaskPriority.LOW;
    const titleBase = question.questionTitle ? `Rework answer: ${question.questionTitle}` : 'Rework low-scoring interview answer';

    return {
      title: truncate(titleBase, 180),
      description: question.feedback ?? 'Revise this answer using the expected concepts, keywords, and a concise example.',
      category: 'Question Practice',
      priority,
      dueDate: this.calculateDueDate(priority),
    };
  }

  private getQuestionPercentage(question: QuestionFeedbackInput): number {
    if (typeof question.percentage === 'number') {
      return question.percentage;
    }

    if (typeof question.score === 'number' && typeof question.maxScore === 'number' && question.maxScore > 0) {
      return (question.score / question.maxScore) * 100;
    }

    if (typeof question.score === 'number' && question.score <= 100) {
      return question.score;
    }

    return 100;
  }

  private inferCategory(weakness: string): string {
    const lower = weakness.toLowerCase();

    if (lower.includes('keyword')) {
      return 'Keyword Coverage';
    }

    if (lower.includes('example') || lower.includes('project')) {
      return 'Examples';
    }

    if (lower.includes('query') || lower.includes('database') || lower.includes('index')) {
      return 'Database';
    }

    if (lower.includes('length') || lower.includes('complete')) {
      return 'Answer Completeness';
    }

    if (lower.includes('confidence') || lower.includes('structure')) {
      return 'Answer Structure';
    }

    return 'General Practice';
  }

  private calculateDueDate(priority: PracticeTaskPriority): Date {
    const daysByPriority = {
      [PracticeTaskPriority.HIGH]: 3,
      [PracticeTaskPriority.MEDIUM]: 7,
      [PracticeTaskPriority.LOW]: 14,
    } satisfies Record<PracticeTaskPriority, number>;

    return new Date(Date.now() + daysByPriority[priority] * 24 * 60 * 60 * 1000);
  }
}

import type { PracticeTaskPriority, PracticeTaskStatus } from '../../../generated/prisma/client.js';

export type PracticeTaskDto = {
  id: string;
  candidateId: string;
  sessionId: string;
  title: string;
  description: string | null;
  category: string;
  priority: PracticeTaskPriority;
  status: PracticeTaskStatus;
  dueDate: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type PracticePlanProgressDto = {
  totalTasks: number;
  pendingTasks: number;
  inProgressTasks: number;
  completedTasks: number;
  progressPercentage: number;
};

export type PracticePlanDto = {
  progress: PracticePlanProgressDto;
  tasks: PracticeTaskDto[];
};

export type UpdatePracticeTaskDto = {
  status?: Exclude<PracticeTaskStatus, 'SKIPPED'>;
  dueDate?: Date | null;
};

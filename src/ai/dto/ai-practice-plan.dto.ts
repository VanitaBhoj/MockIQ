import type { PracticeTaskPriority } from '../../generated/prisma/client.js';

export type GenerateAIPracticePlanRequestDto = {
  regenerate?: boolean;
};

export type AIPracticePlanTaskDto = {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: 'Low' | 'Medium' | 'High';
  estimatedTimeMinutes: number;
  dueInDays: number;
  reason: string;
  savedPracticeTask: {
    id: string;
    priority: PracticeTaskPriority;
    dueDate: string | null;
  };
};

export type AIPracticePlanResponseDto = {
  summary: string;
  tasks: AIPracticePlanTaskDto[];
  aiMetadata: {
    model: string;
    promptVersion: string;
    timestamp: string;
    confidence: number;
    correlationId: string;
    fallbackUsed: boolean;
  };
};

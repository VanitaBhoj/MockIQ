import type { AIProvider, AIRequestStatus } from '../../generated/prisma/client.js';
import type { AIUsage } from '../types/ai.types.js';

export type AIRequestLogDto = {
  id: string;
  correlationId: string;
  actorId: string | null;
  feature: string;
  provider: AIProvider;
  model: string;
  promptVersion: string;
  status: AIRequestStatus;
  fallbackUsed: boolean;
  usage: AIUsage;
  estimatedCostUsd: string | null;
  latencyMs: number | null;
  retryCount: number;
  errorCode: string | null;
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
};

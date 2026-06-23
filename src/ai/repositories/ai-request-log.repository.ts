import { prisma } from '../../database/prisma.js';
import type { AIProvider, AIRequestStatus, Prisma } from '../../generated/prisma/client.js';

export class AIRequestLogRepository {
  async createPending(data: {
    correlationId: string;
    actorId?: string;
    feature: string;
    provider: AIProvider;
    model: string;
    promptVersion: string;
    inputHash?: string;
    requestPayload: Prisma.InputJsonValue;
  }) {
    return prisma.aIRequestLog.create({
      data: {
        correlationId: data.correlationId,
        feature: data.feature,
        provider: data.provider,
        model: data.model,
        promptVersion: data.promptVersion,
        requestPayload: data.requestPayload,
        ...(data.actorId ? { actorId: data.actorId } : {}),
        ...(data.inputHash ? { inputHash: data.inputHash } : {}),
      },
    });
  }

  async markCompleted(
    correlationId: string,
    data: {
      status: AIRequestStatus;
      rawResponse: Prisma.InputJsonValue;
      validatedOutput: Prisma.InputJsonValue;
      fallbackUsed: boolean;
      promptTokens: number;
      completionTokens: number;
      totalTokens: number;
      estimatedCostUsd: number;
      latencyMs: number;
      retryCount: number;
      provider: AIProvider;
      model: string;
    },
  ) {
    return prisma.aIRequestLog.update({
      where: { correlationId },
      data,
    });
  }

  async markFailed(
    correlationId: string,
    data: {
      status: AIRequestStatus;
      errorCode: string;
      errorMessage: string;
      latencyMs: number;
      retryCount: number;
      rawResponse?: Prisma.InputJsonValue;
    },
  ) {
    return prisma.aIRequestLog.update({
      where: { correlationId },
      data,
    });
  }
}

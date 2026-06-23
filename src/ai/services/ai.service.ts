import { createHash, randomUUID } from 'node:crypto';
import { AuditAction, AIProvider, AIRequestStatus, type Prisma } from '../../generated/prisma/client.js';
import { AuditRepository } from '../../auth/repositories/audit.repository.js';
import { env } from '../../config/env.js';
import { logger } from '../../config/logger.js';
import { AIRequestLogRepository } from '../repositories/ai-request-log.repository.js';
import { validateStructuredOutput } from '../schemas/ai-output.schema.js';
import type { AICompletionRequest, AICompletionResult, AIMessage, AIProviderResponse } from '../types/ai.types.js';
import { AIOutputValidationError, AIProviderError, AIServiceError } from './ai.errors.js';
import { AICostService } from './ai-cost.service.js';
import { AIRetryService } from './ai-retry.service.js';
import { AIProviderFactory } from '../providers/provider-factory.js';

const toJsonValue = (value: unknown): Prisma.InputJsonValue => JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;

const hashInput = (input: unknown): string =>
  createHash('sha256').update(JSON.stringify(input)).digest('hex');

const getErrorCode = (error: unknown): string => {
  if (error instanceof AIServiceError) {
    return error.code;
  }

  return 'AI_UNKNOWN_ERROR';
};

const getErrorMessage = (error: unknown): string => (error instanceof Error ? error.message : String(error));

const getStatusForError = (error: unknown): AIRequestStatus => {
  if (error instanceof AIOutputValidationError) {
    return AIRequestStatus.VALIDATION_FAILED;
  }

  if (error instanceof AIProviderError && error.code === 'AI_PROVIDER_TIMEOUT') {
    return AIRequestStatus.TIMEOUT;
  }

  return AIRequestStatus.FAILED;
};

export class AIService {
  constructor(
    private readonly providerFactory = new AIProviderFactory(),
    private readonly requestLogRepository = new AIRequestLogRepository(),
    private readonly retryService = new AIRetryService(),
    private readonly costService = new AICostService(),
    private readonly auditRepository = new AuditRepository(),
  ) {}

  async generateStructuredOutput<TOutput>(request: AICompletionRequest<TOutput>): Promise<AICompletionResult<TOutput>> {
    const startedAt = Date.now();
    const correlationId = request.correlationId ?? randomUUID();
    const model = request.model ?? env.AI_MODEL;
    const provider = this.providerFactory.getDefaultProvider();
    const validatedInput = request.inputSchema.parse(request.input);
    const messages = this.buildMessages(request.prompt.systemPrompt, validatedInput);

    await this.requestLogRepository.createPending({
      correlationId,
      feature: request.feature,
      provider: provider.provider,
      model,
      promptVersion: request.prompt.version,
      inputHash: hashInput(validatedInput),
      requestPayload: toJsonValue({
        messages,
        temperature: request.temperature ?? 0.2,
      }),
      ...(request.actorId ? { actorId: request.actorId } : {}),
    });

    try {
      const { result: providerResponse, retryCount } = await this.retryService.execute(() =>
        provider.generate({
          correlationId,
          feature: request.feature,
          model,
          messages,
          timeoutMs: env.AI_TIMEOUT_MS,
          ...(request.temperature !== undefined ? { temperature: request.temperature } : {}),
        }),
      );
      const output = await this.validateProviderOutput(providerResponse, request);
      const estimatedCostUsd = this.costService.estimateUsageCost(providerResponse.usage);
      const latencyMs = Date.now() - startedAt;

      await this.requestLogRepository.markCompleted(correlationId, {
        status: AIRequestStatus.SUCCESS,
        provider: providerResponse.provider,
        model: providerResponse.model,
        rawResponse: toJsonValue(providerResponse.raw),
        validatedOutput: toJsonValue(output),
        fallbackUsed: false,
        promptTokens: providerResponse.usage.promptTokens,
        completionTokens: providerResponse.usage.completionTokens,
        totalTokens: providerResponse.usage.totalTokens,
        estimatedCostUsd,
        latencyMs,
        retryCount,
      });

      await this.auditAIRequest(request.actorId, correlationId, request.feature, AIRequestStatus.SUCCESS);

      return {
        correlationId,
        provider: providerResponse.provider,
        model: providerResponse.model,
        promptVersion: request.prompt.version,
        output,
        usage: providerResponse.usage,
        fallbackUsed: false,
        estimatedCostUsd,
        latencyMs,
      };
    } catch (error) {
      return this.handleFailure(error, request, {
        correlationId,
        startedAt,
        model,
        provider: provider.provider,
      });
    }
  }

  private buildMessages(systemPrompt: string, input: unknown): AIMessage[] {
    return [
      {
        role: 'system',
        content: `${systemPrompt}\nReturn only valid JSON. Never include markdown fences or explanatory prose.`,
      },
      {
        role: 'user',
        content: JSON.stringify(input),
      },
    ];
  }

  private async validateProviderOutput<TOutput>(
    providerResponse: AIProviderResponse,
    request: AICompletionRequest<TOutput>,
  ): Promise<TOutput> {
    const output = validateStructuredOutput(providerResponse.content, request.outputSchema);

    if (request.businessValidator) {
      await request.businessValidator(output);
    }

    return output;
  }

  private async handleFailure<TOutput>(
    error: unknown,
    request: AICompletionRequest<TOutput>,
    metadata: {
      correlationId: string;
      startedAt: number;
      model: string;
      provider: AIProvider;
    },
  ): Promise<AICompletionResult<TOutput>> {
    const latencyMs = Date.now() - metadata.startedAt;
    const fallbackOutput = this.getFallbackOutput(request);

    if (env.AI_FALLBACK_ENABLED && fallbackOutput !== null) {
      const fallbackValidator = request.fallbackBusinessValidator ?? request.businessValidator;

      if (fallbackValidator) {
        await fallbackValidator(fallbackOutput);
      }

      await this.requestLogRepository.markCompleted(metadata.correlationId, {
        status: AIRequestStatus.FALLBACK_USED,
        provider: AIProvider.MOCK,
        model: 'deterministic-fallback',
        rawResponse: toJsonValue({ fallbackReason: getErrorCode(error) }),
        validatedOutput: toJsonValue(fallbackOutput),
        fallbackUsed: true,
        promptTokens: 0,
        completionTokens: 0,
        totalTokens: 0,
        estimatedCostUsd: 0,
        latencyMs,
        retryCount: env.AI_MAX_RETRIES,
      });

      await this.auditAIRequest(request.actorId, metadata.correlationId, request.feature, AIRequestStatus.FALLBACK_USED);

      return {
        correlationId: metadata.correlationId,
        provider: AIProvider.MOCK,
        model: 'deterministic-fallback',
        promptVersion: request.prompt.version,
        output: fallbackOutput,
        usage: {
          promptTokens: 0,
          completionTokens: 0,
          totalTokens: 0,
        },
        fallbackUsed: true,
        estimatedCostUsd: 0,
        latencyMs,
      };
    }

    const status = getStatusForError(error);

    await this.requestLogRepository.markFailed(metadata.correlationId, {
      status,
      errorCode: getErrorCode(error),
      errorMessage: getErrorMessage(error),
      latencyMs,
      retryCount: env.AI_MAX_RETRIES,
    });

    await this.auditAIRequest(request.actorId, metadata.correlationId, request.feature, status);

    logger.warn(
      {
        correlationId: metadata.correlationId,
        provider: metadata.provider,
        feature: request.feature,
        errorCode: getErrorCode(error),
      },
      'AI request failed',
    );

    throw error;
  }

  private getFallbackOutput<TOutput>(request: AICompletionRequest<TOutput>): TOutput | null {
    if (!request.fallbackOutput) {
      return null;
    }

    return typeof request.fallbackOutput === 'function'
      ? (request.fallbackOutput as () => TOutput)()
      : request.fallbackOutput;
  }

  private async auditAIRequest(
    actorId: string | undefined,
    correlationId: string,
    feature: string,
    status: AIRequestStatus,
  ): Promise<void> {
    await this.auditRepository.create({
      action: AuditAction.CREATE,
      entityType: 'AIRequestLog',
      entityId: correlationId,
      description: 'AI request processed through centralized service',
      metadata: {
        feature,
        status,
        correlationId,
      },
      ipAddress: undefined,
      userAgent: undefined,
      ...(actorId ? { actorId } : {}),
    });
  }
}

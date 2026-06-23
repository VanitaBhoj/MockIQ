import { AIProvider } from '../../generated/prisma/client.js';
import type { AIProviderClient, AIProviderRequest, AIProviderResponse } from '../types/ai.types.js';

export class MockAIProvider implements AIProviderClient {
  readonly provider = AIProvider.MOCK;

  async generate(request: AIProviderRequest): Promise<AIProviderResponse> {
    return {
      provider: this.provider,
      model: request.model,
      content: JSON.stringify({
        provider: 'MOCK',
        message: 'Mock AI provider response. Configure a real provider before enabling AI features.',
        correlationId: request.correlationId,
      }),
      raw: {
        provider: 'MOCK',
        feature: request.feature,
      },
      usage: {
        promptTokens: 0,
        completionTokens: 0,
        totalTokens: 0,
      },
    };
  }
}

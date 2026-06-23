import { env } from '../../config/env.js';
import { AIProvider } from '../../generated/prisma/client.js';
import type { AIProviderClient } from '../types/ai.types.js';
import { GeminiProvider } from './gemini.provider.js';
import { MockAIProvider } from './mock.provider.js';
import { OpenAIProvider } from './openai.provider.js';

export class AIProviderFactory {
  private readonly providers = new Map<AIProvider, AIProviderClient>([
    [AIProvider.MOCK, new MockAIProvider()],
    [AIProvider.OPENAI, new OpenAIProvider()],
    [AIProvider.GEMINI, new GeminiProvider()],
  ]);

  getDefaultProvider(): AIProviderClient {
    return this.getProvider(env.AI_PROVIDER);
  }

  getProvider(provider: AIProvider | keyof typeof AIProvider): AIProviderClient {
    const selected = this.providers.get(provider as AIProvider);

    if (!selected) {
      return this.providers.get(AIProvider.MOCK) as AIProviderClient;
    }

    return selected;
  }

  getFallbackProvider(): AIProviderClient {
    return this.getProvider(AIProvider.MOCK);
  }
}

import { env } from '../../config/env.js';
import { AIProvider } from '../../generated/prisma/client.js';
import { AIProviderError } from '../services/ai.errors.js';
import type { AIProviderClient, AIProviderRequest, AIProviderResponse } from '../types/ai.types.js';
import { assertOkResponse, withTimeout } from './provider-utils.js';

type OpenAIChatResponse = {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
  };
};

export class OpenAIProvider implements AIProviderClient {
  readonly provider = AIProvider.OPENAI;

  async generate(request: AIProviderRequest): Promise<AIProviderResponse> {
    if (!env.OPENAI_API_KEY) {
      throw new AIProviderError('OPENAI_API_KEY_MISSING', 'OPENAI_API_KEY is required for the OpenAI provider.', false);
    }

    return withTimeout(request.timeoutMs, async (signal) => {
      const response = await fetch(`${env.OPENAI_BASE_URL}/chat/completions`, {
        method: 'POST',
        signal,
        headers: {
          Authorization: `Bearer ${env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: request.model,
          messages: request.messages,
          temperature: request.temperature ?? 0.2,
          response_format: { type: 'json_object' },
        }),
      });

      await assertOkResponse(response);
      const raw = (await response.json()) as OpenAIChatResponse;
      const content = raw.choices?.[0]?.message?.content;

      if (!content) {
        throw new AIProviderError('OPENAI_EMPTY_RESPONSE', 'OpenAI response did not contain message content.', true, raw);
      }

      return {
        provider: this.provider,
        model: request.model,
        content,
        raw,
        usage: {
          promptTokens: raw.usage?.prompt_tokens ?? 0,
          completionTokens: raw.usage?.completion_tokens ?? 0,
          totalTokens: raw.usage?.total_tokens ?? 0,
        },
      };
    });
  }
}

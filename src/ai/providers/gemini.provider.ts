import { env } from '../../config/env.js';
import { AIProvider } from '../../generated/prisma/client.js';
import { AIProviderError } from '../services/ai.errors.js';
import type { AIProviderClient, AIProviderRequest, AIProviderResponse } from '../types/ai.types.js';
import { assertOkResponse, withTimeout } from './provider-utils.js';

type GeminiResponse = {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
  }>;
  usageMetadata?: {
    promptTokenCount?: number;
    candidatesTokenCount?: number;
    totalTokenCount?: number;
  };
};

export class GeminiProvider implements AIProviderClient {
  readonly provider = AIProvider.GEMINI;

  async generate(request: AIProviderRequest): Promise<AIProviderResponse> {
    if (!env.GEMINI_API_KEY) {
      throw new AIProviderError('GEMINI_API_KEY_MISSING', 'GEMINI_API_KEY is required for the Gemini provider.', false);
    }

    return withTimeout(request.timeoutMs, async (signal) => {
      const systemInstruction = request.messages.find((message) => message.role === 'system')?.content;
      const contents = request.messages
        .filter((message) => message.role !== 'system')
        .map((message) => ({
          role: message.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: message.content }],
        }));
      const response = await fetch(
        `${env.GEMINI_BASE_URL}/models/${encodeURIComponent(request.model)}:generateContent?key=${env.GEMINI_API_KEY}`,
        {
          method: 'POST',
          signal,
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            ...(systemInstruction ? { systemInstruction: { parts: [{ text: systemInstruction }] } } : {}),
            contents,
            generationConfig: {
              temperature: request.temperature ?? 0.2,
              responseMimeType: 'application/json',
            },
          }),
        },
      );

      await assertOkResponse(response);
      const raw = (await response.json()) as GeminiResponse;
      const content = raw.candidates?.[0]?.content?.parts?.map((part) => part.text ?? '').join('');

      if (!content) {
        throw new AIProviderError('GEMINI_EMPTY_RESPONSE', 'Gemini response did not contain text content.', true, raw);
      }

      return {
        provider: this.provider,
        model: request.model,
        content,
        raw,
        usage: {
          promptTokens: raw.usageMetadata?.promptTokenCount ?? 0,
          completionTokens: raw.usageMetadata?.candidatesTokenCount ?? 0,
          totalTokens: raw.usageMetadata?.totalTokenCount ?? 0,
        },
      };
    });
  }
}

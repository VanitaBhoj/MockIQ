import { AIProviderError } from '../services/ai.errors.js';

export const withTimeout = async <TResult>(
  timeoutMs: number,
  executor: (signal: AbortSignal) => Promise<TResult>,
): Promise<TResult> => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await executor(controller.signal);
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new AIProviderError('AI_PROVIDER_TIMEOUT', 'AI provider request timed out.', true, error);
    }

    throw error;
  } finally {
    clearTimeout(timeout);
  }
};

export const assertOkResponse = async (response: Response): Promise<void> => {
  if (response.ok) {
    return;
  }

  const body = await response.text();
  const retryable = response.status === 429 || response.status >= 500;

  throw new AIProviderError(
    'AI_PROVIDER_HTTP_ERROR',
    `AI provider request failed with status ${response.status}.`,
    retryable,
    body,
  );
};

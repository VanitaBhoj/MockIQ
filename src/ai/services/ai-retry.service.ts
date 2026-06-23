import { env } from '../../config/env.js';
import { AIServiceError } from './ai.errors.js';

export type RetryResult<TResult> = {
  result: TResult;
  retryCount: number;
};

const delay = async (ms: number): Promise<void> => {
  await new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
};

export class AIRetryService {
  async execute<TResult>(operation: () => Promise<TResult>): Promise<RetryResult<TResult>> {
    let retryCount = 0;
    let lastError: unknown;

    for (let attempt = 0; attempt <= env.AI_MAX_RETRIES; attempt += 1) {
      try {
        const result = await operation();
        return { result, retryCount };
      } catch (error) {
        lastError = error;
        const retryable = error instanceof AIServiceError ? error.retryable : true;

        if (!retryable || attempt >= env.AI_MAX_RETRIES) {
          throw error;
        }

        retryCount += 1;
        await delay(Math.min(250 * 2 ** attempt, 2000));
      }
    }

    throw lastError instanceof Error ? lastError : new Error(String(lastError));
  }
}

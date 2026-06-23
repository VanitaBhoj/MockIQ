export class AIServiceError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly retryable = false,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'AIServiceError';
  }
}

export class AIProviderError extends AIServiceError {
  constructor(code: string, message: string, retryable = true, details?: unknown) {
    super(code, message, retryable, details);
    this.name = 'AIProviderError';
  }
}

export class AIOutputValidationError extends AIServiceError {
  constructor(message: string, details?: unknown) {
    super('AI_OUTPUT_VALIDATION_FAILED', message, false, details);
    this.name = 'AIOutputValidationError';
  }
}

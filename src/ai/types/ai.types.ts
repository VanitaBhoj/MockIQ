import type { z } from 'zod';
import type { AIProvider } from '../../generated/prisma/client.js';

export type AIMessageRole = 'system' | 'user' | 'assistant';

export type AIMessage = {
  role: AIMessageRole;
  content: string;
};

export type PromptDefinition = {
  feature: string;
  version: string;
  systemPrompt: string;
};

export type AIUsage = {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
};

export type AIProviderRequest = {
  correlationId: string;
  feature: string;
  model: string;
  messages: AIMessage[];
  temperature?: number;
  timeoutMs: number;
};

export type AIProviderResponse = {
  provider: AIProvider;
  model: string;
  content: string;
  raw: unknown;
  usage: AIUsage;
};

export type AIProviderClient = {
  readonly provider: AIProvider;
  generate(request: AIProviderRequest): Promise<AIProviderResponse>;
};

export type AICompletionRequest<TOutput> = {
  actorId?: string;
  feature: string;
  prompt: PromptDefinition;
  input: unknown;
  inputSchema: z.ZodType;
  outputSchema: z.ZodType<TOutput>;
  businessValidator?: (output: TOutput) => void | Promise<void>;
  fallbackBusinessValidator?: (output: TOutput) => void | Promise<void>;
  fallbackOutput?: TOutput | (() => TOutput);
  model?: string;
  temperature?: number;
  correlationId?: string;
};

export type AICompletionResult<TOutput> = {
  correlationId: string;
  provider: AIProvider;
  model: string;
  promptVersion: string;
  output: TOutput;
  usage: AIUsage;
  fallbackUsed: boolean;
  estimatedCostUsd: number;
  latencyMs: number;
};

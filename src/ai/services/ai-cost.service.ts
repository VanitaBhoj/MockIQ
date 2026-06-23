import { env } from '../../config/env.js';
import type { AIUsage } from '../types/ai.types.js';

export class AICostService {
  estimateUsageCost(usage: AIUsage): number {
    const inputCost = (usage.promptTokens / 1000) * env.AI_INPUT_COST_PER_1K_TOKENS_USD;
    const outputCost = (usage.completionTokens / 1000) * env.AI_OUTPUT_COST_PER_1K_TOKENS_USD;
    return Math.round((inputCost + outputCost) * 1_000_000) / 1_000_000;
  }
}

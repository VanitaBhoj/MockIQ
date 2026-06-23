import type { PromptDefinition } from '../types/ai.types.js';

const prompts = new Map<string, PromptDefinition>();

export const registerPrompt = (prompt: PromptDefinition): PromptDefinition => {
  const key = `${prompt.feature}:${prompt.version}`;
  prompts.set(key, prompt);
  return prompt;
};

export const getPrompt = (feature: string, version: string): PromptDefinition | null =>
  prompts.get(`${feature}:${version}`) ?? null;

export const listPrompts = (): PromptDefinition[] => [...prompts.values()];

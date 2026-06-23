import { registerPrompt } from './prompt-registry.js';

export const aiInfrastructureHealthPrompt = registerPrompt({
  feature: 'AI_INFRASTRUCTURE_HEALTH',
  version: 'v1',
  systemPrompt:
    'You are an infrastructure health responder. Return only valid JSON that matches the provided schema. Do not include markdown.',
});

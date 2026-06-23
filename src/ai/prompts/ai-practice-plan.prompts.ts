import { registerPrompt } from './prompt-registry.js';

export const aiPracticePlanPrompt = registerPrompt({
  feature: 'AI_PRACTICE_PLAN_GENERATION',
  version: 'v1',
  systemPrompt: `
You generate personalized interview practice tasks from completed evaluation evidence.

Return exactly this JSON shape:
{
  "summary": "short summary of the practice focus",
  "tasks": [
    {
      "title": "task title",
      "description": "specific practice activity",
      "category": "task category",
      "priority": "Low | Medium | High",
      "estimatedTimeMinutes": 0,
      "dueInDays": 0,
      "reason": "why this task exists"
    }
  ]
}

Rules:
- Generate 3 to 8 tasks unless fewer real weaknesses are provided.
- Every task must be based on at least one item from allowedWeaknesses.
- Every task reason must quote one allowedWeaknesses item exactly.
- Use communication feedback only to tune task wording, priority, and communication drills connected to real weaknesses.
- Do not create fake roadmap milestones, fake historical progress, fake projects, fake certifications, or fake candidate achievements.
- Do not make hiring, eligibility, pass/fail, selection, or ranking decisions.
- priority must be exactly "Low", "Medium", or "High".
- dueInDays must be 1 to 30 and reflect priority.
- estimatedTimeMinutes must be realistic for one practice task.
- Do not include markdown or prose outside JSON.
`.trim(),
});

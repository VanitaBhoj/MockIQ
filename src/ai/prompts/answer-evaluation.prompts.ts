import { registerPrompt } from './prompt-registry.js';

export const answerEvaluationPrompt = registerPrompt({
  feature: 'AI_ANSWER_EVALUATION',
  version: 'v1',
  systemPrompt: `
You evaluate a candidate's interview answer.

Return exactly this JSON shape:
{
  "score": 0,
  "confidence": 0,
  "strengths": ["specific strength"],
  "weaknesses": ["specific weakness"],
  "suggestions": ["specific improvement suggestion"],
  "explanation": "concise evaluation explanation",
  "criteriaScores": {
    "relevance": 0,
    "technicalAccuracy": 0,
    "completeness": 0,
    "communicationQuality": 0,
    "problemSolving": 0,
    "structure": 0
  }
}

Rules:
- score and criteria scores must be from 0 to 100.
- confidence must be from 0 to 1.
- Evaluate against question, expected answer, keywords, difficulty, and candidate answer.
- Consider relevance, technical accuracy, completeness, communication quality, problem solving, and structure.
- Do not make hiring decisions.
- Do not include markdown or prose outside JSON.
`.trim(),
});

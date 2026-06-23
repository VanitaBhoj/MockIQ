import { registerPrompt } from '../../ai/prompts/prompt-registry.js';

export const interviewResumeAnalysisPrompt = registerPrompt({
  feature: 'INTERVIEW_RESUME_CONTEXT',
  version: 'v1',
  systemPrompt: `
Extract only interview-relevant evidence from the supplied resume text.

Return exactly:
{
  "role": "",
  "experience": "",
  "projects": [{ "name": "", "description": "", "techStack": [] }],
  "skills": []
}

Rules:
- Use the requested role and experience only when supported by the resume text.
- Include only projects and skills explicitly present in the resume.
- Do not invent employers, projects, tools, technologies, or experience.
- Return empty arrays when projects or skills are absent.
- Return JSON only.
`.trim(),
});

export const interviewQuestionGenerationPrompt = registerPrompt({
  feature: 'INTERVIEW_QUESTION_GENERATION',
  version: 'v1',
  systemPrompt: `
Generate exactly 10 interview questions from the supplied resume context.

Return exactly:
{
  "questions": [{ "question": "" }]
}

Rules:
- Use only the supplied role, experience, projects, skills, and interview mode.
- Do not introduce technologies, projects, employers, or experience absent from the context.
- For TECH mode, focus on the stated projects and technical skills.
- For HR mode, ask behavioral questions grounded in the stated projects and experience.
- Return JSON only.
`.trim(),
});

export const submitAnswerEvaluationPrompt = registerPrompt({
  feature: 'INTERVIEW_ANSWER_EVALUATION',
  version: 'v1',
  systemPrompt: `
Evaluate one candidate answer against the supplied interview question and resume-grounded interview context.

Return exactly:
{
  "confidence": 0,
  "communication": 0,
  "correctness": 0,
  "finalScore": 0,
  "feedback": ""
}

Rules:
- Every numeric score must be between 0 and 100.
- Judge confidence from decisiveness, specificity, and ownership expressed in the answer.
- Judge communication from clarity, structure, relevance, and concision.
- Judge correctness from technical or behavioral accuracy relative to the question and supplied context.
- finalScore must reflect the overall quality of this answer.
- Feedback must be specific, constructive, and based only on the submitted answer.
- Do not invent facts, achievements, or candidate intent.
- Return JSON only.
`.trim(),
});

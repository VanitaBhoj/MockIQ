# Communication Feedback AI

## 1. Prompt Design

Prompt version: `v1`

Feature key: `AI_COMMUNICATION_FEEDBACK`

The prompt asks the model to assess only communication quality: clarity, structure, confidence of expression, and conciseness. It explicitly forbids hiring, eligibility, selection, pass/fail, or ranking decisions.

## 2. JSON Schema

The AI output is validated with `communicationFeedbackOutputSchema`:

```json
{
  "clarityScore": 0,
  "structureScore": 0,
  "confidenceScore": 0,
  "concisenessScore": 0,
  "overallCommunicationScore": 0,
  "strengths": [],
  "improvementAreas": [],
  "rewrittenAnswerSuggestion": "",
  "explanation": ""
}
```

All scores are `0..100`. Feedback arrays require at least one concise item.

## 3. Validation Strategy

Request validation uses Zod at the route layer. AI input and output are re-validated inside the centralized AI service. A business validator also checks that `overallCommunicationScore` is aligned with the average of the four criteria and blocks hiring eligibility language.

## 4. Service Implementation

`CommunicationFeedbackService` calls only `AIService.generateStructuredOutput`, passing prompt, input schema, output schema, fallback output, and validators. Timeout, retry, AI request logging, cost estimation, and audit logging are inherited from the centralized AI service layer.

## 5. Controller Implementation

`CommunicationFeedbackController.analyzeCommunication` calls the service and returns the standard API response format:

```json
{
  "data": {},
  "meta": {
    "requestId": "..."
  },
  "error": null
}
```

## 6. API Examples

Request:

```http
POST /api/v1/ai/communication-feedback
Content-Type: application/json
Authorization: Bearer <token>
```

```json
{
  "questionText": "Tell me about a time you handled a production issue.",
  "candidateAnswer": "I checked logs, found the cause, worked with the team, fixed it, and later added monitoring.",
  "interviewType": "behavioral",
  "difficultyLevel": "MEDIUM",
  "targetRole": "Backend Engineer"
}
```

Response:

```json
{
  "data": {
    "clarityScore": 78,
    "structureScore": 64,
    "confidenceScore": 72,
    "concisenessScore": 88,
    "overallCommunicationScore": 76,
    "strengths": ["The answer is easy to understand."],
    "improvementAreas": ["Add a clearer result or measurable impact."],
    "rewrittenAnswerSuggestion": "A clearer rewritten answer...",
    "explanation": "Communication-focused coaching feedback only.",
    "aiMetadata": {
      "model": "gpt-...",
      "promptVersion": "v1",
      "timestamp": "2026-06-17T00:00:00.000Z",
      "confidence": 0.72,
      "correlationId": "...",
      "fallbackUsed": false
    }
  },
  "meta": {
    "requestId": "..."
  },
  "error": null
}
```

## 7. Fallback Logic

If provider output times out, fails validation, or exhausts retries, deterministic fallback scores the answer from word count, sentence count, structure markers, example language, assertive ownership language, and filler words. The fallback returns coaching hints only and marks `aiMetadata.fallbackUsed` as `true`.

## 8. Testing Checklist

- Valid request returns standard API response.
- Missing or invalid fields return `VALIDATION_ERROR`.
- AI output that violates schema triggers retry/fallback.
- AI output with hiring language is rejected.
- Fallback returns deterministic hints for short, long, and structured answers.
- `overallCommunicationScore` stays aligned with criteria average.
- AI request log stores model, prompt version, validated output, fallback flag, latency, retry count, and timestamps.
- Audit log is created for the centralized AI request.

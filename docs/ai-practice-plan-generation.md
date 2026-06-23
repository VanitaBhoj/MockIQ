# AI Practice Plan Generation

## 1. Prompt Design

Prompt version: `v1`

Feature key: `AI_PRACTICE_PLAN_GENERATION`

The prompt generates practice tasks from completed evaluation evidence. It requires every task reason to quote a real weakness from `allowedWeaknesses` and forbids fake roadmap milestones, fake achievements, and hiring eligibility language.

## 2. JSON Schema

The AI output is validated by `aiPracticePlanOutputSchema`:

```json
{
  "summary": "",
  "tasks": [
    {
      "title": "",
      "description": "",
      "category": "",
      "priority": "Low | Medium | High",
      "estimatedTimeMinutes": 0,
      "dueInDays": 0,
      "reason": ""
    }
  ]
}
```

The response also includes `aiMetadata` with `model`, `promptVersion`, `timestamp`, `confidence`, `correlationId`, and `fallbackUsed`.

## 3. Validation Strategy

Request params and body are validated with Zod. AI input and output are validated inside the centralized AI service. A business validator rejects duplicate task titles, hiring decision language, fake roadmap language, and any task whose reason does not cite a real evaluation weakness.

## 4. Service Implementation

`AIPracticePlanGenerationService` uses only `AIService.generateStructuredOutput` for AI calls. The centralized layer handles timeout, retry, provider errors, fallback execution, AI request logging, and baseline audit logging.

## 5. Controller Implementation

`AIPracticePlanController.generatePracticePlan` validates authentication, delegates to the service, and returns the standard API shape:

```json
{
  "data": {},
  "meta": {
    "requestId": "..."
  },
  "error": null
}
```

## 6. PracticeTask Saving Logic

Generated tasks are saved into `PracticeTask` with `candidateId`, `sessionId`, `evaluationId`, `title`, `description`, `category`, `targetRole`, `priority`, and computed `dueDate`. The table does not currently contain `estimatedTimeMinutes` or `reason`, so those remain in the API response while durable task fields are persisted.

If tasks already exist for the session, the endpoint returns `PRACTICE_TASKS_ALREADY_EXIST` unless `regenerate=true` is passed.

## 7. Fallback Logic

If AI fails or returns invalid output, deterministic fallback generates tasks only from completed evaluation weaknesses. Communication feedback can influence category and priority, but it does not create tasks without a real evaluation weakness.

## 8. API Examples

Request:

```http
POST /api/v1/ai/practice-plan/550e8400-e29b-41d4-a716-446655440000
Content-Type: application/json
Authorization: Bearer <token>
```

```json
{
  "regenerate": false
}
```

Response:

```json
{
  "data": {
    "summary": "Focus on answer completeness, examples, and communication structure.",
    "tasks": [
      {
        "id": "practice-task-id",
        "title": "Practice answer completeness: Missing key concepts",
        "description": "Create and rehearse one improved answer...",
        "category": "Answer Completeness",
        "priority": "High",
        "estimatedTimeMinutes": 45,
        "dueInDays": 3,
        "reason": "Based on real evaluation weakness: \"Missing key concepts\".",
        "savedPracticeTask": {
          "id": "practice-task-id",
          "priority": "HIGH",
          "dueDate": "2026-06-20T00:00:00.000Z"
        }
      }
    ],
    "aiMetadata": {
      "model": "gpt-...",
      "promptVersion": "v1",
      "timestamp": "2026-06-17T00:00:00.000Z",
      "confidence": 0.81,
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

## 9. Testing Checklist

- Candidate can generate only for own session.
- Non-candidate roles are rejected.
- Missing session returns `SESSION_NOT_FOUND`.
- Incomplete or missing evaluation returns `COMPLETED_EVALUATION_REQUIRED`.
- No real weaknesses returns `NO_REAL_WEAKNESSES_FOUND`.
- Existing session tasks without `regenerate=true` return `PRACTICE_TASKS_ALREADY_EXIST`.
- AI output is rejected if a task reason does not cite a real weakness.
- AI output is rejected if it contains hiring or fake roadmap language.
- AI failure uses deterministic fallback.
- Generated tasks are saved to `PracticeTask`.
- AI request log stores provider/model/prompt version/fallback/retry/latency data.
- Audit log records AI practice plan generation metadata.

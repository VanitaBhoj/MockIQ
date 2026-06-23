# Adaptive Question Generation

## API

`POST /api/v1/ai/generate-questions`

Role: `CANDIDATE`

```json
{
  "targetRole": "Backend Developer",
  "interviewType": "Technical",
  "difficulty": "MEDIUM",
  "category": "TECHNICAL",
  "questionType": "TEXT",
  "questionCount": 5,
  "weakAreas": ["Database indexing", "Query plans"],
  "excludeQuestionIds": ["uuid"]
}
```

`targetRole` and `interviewType` can be omitted when the candidate profile already has them.

## Response

```json
{
  "data": {
    "questions": [
      {
        "title": "Explain index tradeoffs in a write-heavy table",
        "questionText": "You are designing a table that receives frequent writes. How would you decide which indexes to create?",
        "category": "TECHNICAL",
        "subCategory": "Database",
        "difficulty": "MEDIUM",
        "questionType": "TEXT",
        "expectedAnswer": "A strong answer explains read/write tradeoffs, query patterns, storage cost, and measurement using query plans.",
        "keywords": ["index", "write overhead", "query plan"],
        "tags": ["database", "backend"],
        "targetedWeakAreas": ["Query plans"],
        "adaptationReason": "Targets the candidate's previous weakness around explaining query plans."
      }
    ],
    "source": "AI",
    "correlationId": "uuid",
    "promptVersion": "v1"
  },
  "meta": {
    "requestId": "request-id"
  },
  "error": null
}
```

`source` is `QUESTION_BANK_FALLBACK` when AI fails or returns invalid output.

## Prompt Design

Prompt: `ADAPTIVE_QUESTION_GENERATION:v1`

The prompt requires:

- Strict JSON only.
- Exact `questions` array shape.
- Candidate profile awareness.
- Previous evaluation and weak-area targeting.
- Requested role/interview type/difficulty/category alignment.
- Duplicate avoidance against provided existing questions.

## JSON Schema

Output is validated with Zod:

- `questions`: array, 1-10 items.
- `title`: 8-180 chars.
- `questionText`: 20-2500 chars.
- `category`: `TECHNICAL`, `BEHAVIORAL`, `HR`, `APTITUDE`, `SYSTEM_DESIGN`.
- `difficulty`: `EASY`, `MEDIUM`, `HARD`.
- `questionType`: `TEXT`, `CODING`, `MCQ`.
- `expectedAnswer`: required rubric-style answer.
- `keywords`, `tags`, `targetedWeakAreas`: non-empty string arrays.
- `adaptationReason`: required explanation.

## Validation Strategy

Request validation:

- Authenticated candidate only.
- Valid difficulty/category/question type.
- `questionCount` between 1 and 10.
- Optional exclusion IDs must be UUIDs.

AI validation:

- AI input is validated before provider call.
- Raw response must parse as JSON.
- JSON must match the output Zod schema.
- Business rules validate:
  - exact requested question count,
  - requested difficulty,
  - requested category,
  - requested question type,
  - no duplicates within output,
  - no duplicate title/question text from active Question Bank candidates used in context.

## Fallback Strategy

If AI fails, times out, retries out, or returns invalid output:

1. Use active Question Bank questions.
2. Prefer exact target role, category, difficulty, and question type.
3. Broaden to category/question type when exact matches are sparse.
4. Broaden to question type if needed.
5. Return available real questions in the same response shape.

Fallback output is still schema-validated and stored in `AIRequestLog`.

## Storage and Audit

The centralized AI service stores:

- request correlation ID,
- prompt version,
- provider/model,
- request payload,
- raw response,
- validated output,
- fallback usage,
- token/cost data,
- retry count and latency.

No generated questions are inserted into the Question Bank by this API.

## Testing Checklist

- Candidate can call the endpoint.
- Non-candidate roles are rejected.
- Missing target role fails when profile has no target role.
- Missing interview type fails when profile has no target interview type.
- Invalid enum values are rejected.
- AI output with malformed JSON falls back to Question Bank.
- AI output with duplicate questions falls back to Question Bank.
- AI output duplicating active Question Bank content falls back.
- Fallback returns only real active Question Bank records.
- `excludeQuestionIds` prevents fallback from returning those records.
- `AIRequestLog` stores raw and validated/fallback output.
- Response always uses standard API response format.

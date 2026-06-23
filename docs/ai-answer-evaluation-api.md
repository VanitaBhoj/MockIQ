# AI Answer Evaluation

## API

`POST /api/v1/ai/evaluate-answer`

Role: `CANDIDATE`

```json
{
  "responseId": "uuid",
  "reEvaluate": false
}
```

The API evaluates a stored submitted `Response`. Question, expected answer, keywords, difficulty, and candidate answer are loaded from the database.

## Response

```json
{
  "data": {
    "id": "uuid",
    "responseId": "uuid",
    "sessionId": "uuid",
    "questionId": "uuid",
    "candidateId": "uuid",
    "score": 76.4,
    "deterministicScore": 74,
    "aiScore": 82,
    "confidence": 0.84,
    "strengths": ["Relevant explanation with useful examples."],
    "weaknesses": ["Could mention write overhead more clearly."],
    "suggestions": ["Add one tradeoff and one concrete query example."],
    "explanation": "The answer is relevant and mostly accurate, but misses some expected tradeoffs.",
    "criteriaScores": {
      "relevance": 85,
      "technicalAccuracy": 80,
      "completeness": 75,
      "communicationQuality": 82,
      "problemSolving": 78,
      "structure": 80
    },
    "fallbackUsed": false,
    "aiCorrelationId": "uuid",
    "evaluatedAt": "2026-06-16T10:00:00.000Z"
  },
  "meta": {
    "requestId": "request-id"
  },
  "error": null
}
```

## Prompt Design

Prompt: `AI_ANSWER_EVALUATION:v1`

The prompt requires JSON only:

```json
{
  "score": 0,
  "confidence": 0,
  "strengths": [],
  "weaknesses": [],
  "suggestions": [],
  "explanation": "",
  "criteriaScores": {
    "relevance": 0,
    "technicalAccuracy": 0,
    "completeness": 0,
    "communicationQuality": 0,
    "problemSolving": 0,
    "structure": 0
  }
}
```

## JSON Schema

Validated with Zod:

- `score`: 0-100.
- `confidence`: 0-1.
- `strengths`, `weaknesses`, `suggestions`: 1-8 short strings.
- `explanation`: 20-1200 chars.
- criteria scores: each 0-100.

## Validation Strategy

Request validation:

- Auth required.
- Candidate role required.
- `responseId` must be a UUID.
- Candidate can evaluate only their own response.
- Response must be `SUBMITTED`.

AI validation:

- Input is schema validated before AI call.
- Raw AI text must parse as JSON.
- Output must match the Zod schema.
- Business validation checks that AI score is reasonably aligned with criteria-score average.

## Scoring Merge Strategy

Final score is always code-calculated:

```text
Final Score = 70% Deterministic Score + 30% AI Score
```

If AI fails:

```text
Final Score = Deterministic Score
```

AI-only scoring is never allowed.

## Storage

Per-answer results are stored in `AIAnswerEvaluation`:

- deterministic score
- AI score
- final merged score
- confidence
- strengths, weaknesses, suggestions
- explanation
- criteria scores
- fallback flag
- AI correlation ID

Raw AI request/response remains stored in `AIRequestLog` through the centralized AI service.

## Fallback Strategy

If the provider fails, times out, retries out, or returns invalid output:

- Use deterministic evaluation only.
- Store `aiScore` and `confidence` as `null`.
- Store `fallbackUsed=true`.
- Keep `aiCorrelationId` for traceability.

## Testing Checklist

- Candidate can evaluate own submitted response.
- Candidate cannot evaluate another candidate's response.
- Draft response cannot be evaluated.
- Existing evaluation is returned unless `reEvaluate=true`.
- Deterministic score is always calculated.
- Final score uses 70/30 merge when AI succeeds.
- Final score equals deterministic score when AI fails.
- Invalid AI JSON falls back to deterministic-only scoring.
- AI output schema mismatch falls back.
- AI request is logged in `AIRequestLog`.
- Final answer evaluation is stored in `AIAnswerEvaluation`.
- Standard API response format is preserved.

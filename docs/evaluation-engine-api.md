# Deterministic Evaluation Engine API

Rule-based evaluation works without AI and produces explainable scoring.

## Endpoints

```text
POST /api/v1/interview-sessions/:sessionId/evaluate
GET  /api/v1/interview-sessions/:sessionId/evaluation
```

All endpoints require:

```http
Authorization: Bearer <candidate-access-token>
```

## Evaluate

```http
POST /api/v1/interview-sessions/:sessionId/evaluate
Content-Type: application/json
```

```json
{
  "reEvaluate": false
}
```

If an evaluation already exists, use:

```json
{
  "reEvaluate": true
}
```

## Scoring Algorithm

Each question is scored out of 100:

| Component | Max |
|---|---:|
| Answer completeness | 20 |
| Keyword match | 25 |
| Relevance to expected answer | 25 |
| Answer length appropriateness | 15 |
| Submission completion | 15 |

The final percentage is:

```text
(totalScore / maxScore) * 100
```

## Example Response

```json
{
  "data": {
    "id": "evaluation-id",
    "sessionId": "session-id",
    "candidateId": "candidate-id",
    "totalScore": "156",
    "maxScore": "200",
    "percentage": "78",
    "strengths": ["Good coverage of expected keywords."],
    "weaknesses": ["Some answers need more detail and structure."],
    "suggestions": ["Use concrete examples and mention tradeoffs where relevant."],
    "status": "RULE_BASED_COMPLETED",
    "evaluatedAt": "2026-06-16T13:30:00.000Z",
    "questionScores": [
      {
        "questionId": "question-id",
        "questionTitle": "Explain REST API fundamentals",
        "order": 1,
        "score": 82,
        "maxScore": 100,
        "percentage": 82,
        "components": []
      }
    ]
  },
  "meta": {},
  "error": null
}
```

## Validation Rules

- Candidate must own the session.
- Session must be completed or fully answered.
- Existing evaluations block duplicate generation unless `reEvaluate` is true.
- Only submitted responses are evaluated.
- No AI calls are used.

## Testing Checklist

- [ ] Completed session can be evaluated.
- [ ] Fully answered session can be evaluated.
- [ ] Incomplete session returns `SESSION_NOT_READY_FOR_EVALUATION`.
- [ ] Candidate cannot evaluate another candidate session.
- [ ] Duplicate evaluation returns `EVALUATION_ALREADY_EXISTS`.
- [ ] `reEvaluate: true` updates existing evaluation.
- [ ] Per-question component scores are returned.
- [ ] Strengths, weaknesses, and suggestions are generated.
- [ ] Audit log is created for evaluation generation.

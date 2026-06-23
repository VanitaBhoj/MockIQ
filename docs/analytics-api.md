# Analytics APIs

## Architecture

```text
src/modules/analytics/
├── controllers/analytics.controller.ts
├── dto/analytics.dto.ts
├── repositories/analytics.repository.ts
├── routes/analytics.routes.ts
├── services/analytics.service.ts
└── validators/analytics.validators.ts
```

All endpoints require candidate authentication and return only records owned by the authenticated candidate.

Date filters:

```text
?from=2026-06-01T00:00:00.000Z&to=2026-06-30T23:59:59.999Z
```

## Aggregation Strategy

- Score trend: ordered `Evaluation.percentage` values.
- Interview trend: monthly `InterviewSession` counts grouped by `createdAt`.
- Completion rate: completed sessions divided by total sessions in the filtered range.
- Category performance: `Evaluation.questionScores` joined with submitted `Response.question.category`.
- Practice consistency: monthly created/completed `PracticeTask` counts.
- Practice completion rate: completed tasks divided by created tasks in the filtered range.

Empty months are not generated. Labels appear only when real database records exist.

## APIs

### Score Trend

`GET /api/v1/analytics/score-trend`

```json
{
  "data": {
    "labels": ["2026-06-16"],
    "values": [78],
    "points": [
      {
        "evaluationId": "uuid",
        "sessionId": "uuid",
        "label": "2026-06-16",
        "value": 78,
        "evaluatedAt": "2026-06-16T10:00:00.000Z"
      }
    ],
    "dateRange": {
      "from": null,
      "to": null
    }
  },
  "meta": {
    "requestId": "request-id"
  },
  "error": null
}
```

### Interview Trend

`GET /api/v1/analytics/interview-trend`

```json
{
  "data": {
    "labels": ["2026-06"],
    "values": [3],
    "completedValues": [2],
    "activeValues": [1],
    "completionRate": 66.67,
    "dateRange": {
      "from": null,
      "to": null
    }
  },
  "meta": {
    "requestId": "request-id"
  },
  "error": null
}
```

### Category Performance

`GET /api/v1/analytics/category-performance`

```json
{
  "data": {
    "labels": ["TECHNICAL"],
    "values": [78],
    "categories": [
      {
        "category": "TECHNICAL",
        "averageScore": 78,
        "answeredQuestions": 2
      }
    ],
    "dateRange": {
      "from": null,
      "to": null
    }
  },
  "meta": {
    "requestId": "request-id"
  },
  "error": null
}
```

### Practice Progress

`GET /api/v1/analytics/practice-progress`

```json
{
  "data": {
    "labels": ["2026-06"],
    "values": [2],
    "completedValues": [2],
    "createdValues": [5],
    "completionRate": 40,
    "pendingTasks": 3,
    "completedTasks": 2,
    "dateRange": {
      "from": null,
      "to": null
    }
  },
  "meta": {
    "requestId": "request-id"
  },
  "error": null
}
```

## Testing Checklist

- Candidate can access only their own analytics.
- Non-candidate roles receive forbidden responses.
- Invalid date ranges are rejected.
- Score trend values match `Evaluation.percentage`.
- Interview trend counts match candidate `InterviewSession` records.
- Completion rate uses real completed/total session counts.
- Category performance uses only submitted responses and stored evaluation question scores.
- Practice progress uses only real `PracticeTask` records.
- Empty datasets return empty `labels` and `values`.
- No endpoint returns generated sample data or placeholder chart rows.

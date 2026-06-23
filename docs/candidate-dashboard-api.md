# Candidate Dashboard API

## Endpoint

`GET /api/v1/dashboard/candidate?page=1&limit=20`

- Auth required.
- Candidate role required.
- All values are calculated from persisted database records.

## Query Strategy

- `InterviewSession.count` calculates total, completed, and active interviews.
- `Evaluation.aggregate` calculates average and best score from `percentage`.
- Latest and first scores come from ordered `Evaluation` records.
- `PracticeTask.count` calculates pending/in-progress and completed task totals.
- Recent activity is merged from bounded queries against:
  - `InterviewSession`
  - `Evaluation`
  - `FeedbackReport`
  - `PracticeTask`

## Aggregation Logic

- `totalInterviews`: all candidate sessions.
- `completedInterviews`: sessions with `COMPLETED`.
- `activeInterviews`: sessions with `PENDING` or `IN_PROGRESS`.
- `averageScore`: average `Evaluation.percentage`; `null` when no evaluations exist.
- `bestScore`: max `Evaluation.percentage`; `null` when no evaluations exist.
- `latestScore`: newest evaluation percentage; `null` when no evaluations exist.
- `improvementPercentage`: `((latestScore - firstScore) / firstScore) * 100`; `0` when score history is insufficient.
- `practiceTasksPending`: tasks with `PENDING` or `IN_PROGRESS`.
- `practiceTasksCompleted`: tasks with `COMPLETED`.

## Example Response

```json
{
  "data": {
    "overview": {
      "totalInterviews": 4,
      "completedInterviews": 2,
      "activeInterviews": 1
    },
    "performance": {
      "averageScore": 76.5,
      "bestScore": 82,
      "latestScore": 78,
      "improvementPercentage": 6.85
    },
    "practice": {
      "pendingTasks": 3,
      "completedTasks": 2
    },
    "recentActivity": [
      {
        "type": "EVALUATION",
        "entityId": "uuid",
        "title": "Evaluation generated",
        "description": "Evaluation was generated with 78%.",
        "occurredAt": "2026-06-16T10:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 9,
      "totalPages": 1,
      "hasNextPage": false,
      "hasPreviousPage": false
    }
  },
  "meta": {
    "requestId": "request-id"
  },
  "error": null
}
```

## Testing Checklist

- Candidate can access only their own dashboard.
- Non-candidate roles receive forbidden response.
- Empty candidate account returns zero counts and `null` score fields.
- Completed, active, and total interview counts match `InterviewSession`.
- Average, best, and latest score match `Evaluation.percentage`.
- Improvement is `0` when fewer than two usable scores exist.
- Practice counts match `PracticeTask` statuses.
- Recent activity contains only records owned by the candidate.
- Activity pagination returns stable metadata.
- No hardcoded dashboard statistics are returned.

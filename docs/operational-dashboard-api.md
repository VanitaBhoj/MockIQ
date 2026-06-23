# Coach and Admin Dashboard APIs

## Architecture

```text
src/modules/dashboard/
├── controllers/operational-dashboard.controller.ts
├── dto/operational-dashboard.dto.ts
├── repositories/operational-dashboard.repository.ts
├── services/operational-dashboard.service.ts
└── validators/operational-dashboard.validators.ts
```

The existing dashboard route module exposes candidate, coach, and admin dashboards from one `/api/v1/dashboard` namespace.

## APIs

### Coach Dashboard

`GET /api/v1/dashboard/coach?page=1&limit=20`

Role: `COACH`

```json
{
  "data": {
    "overview": {
      "assignedCandidates": 3,
      "evaluationsCompleted": 8,
      "pendingReviews": 2
    },
    "performance": {
      "averageCandidateScore": 74.5
    },
    "recentActivities": [
      {
        "type": "EVALUATION",
        "entityId": "uuid",
        "title": "Candidate evaluation completed",
        "description": "Aarav Sharma received an evaluation with 78%.",
        "occurredAt": "2026-06-16T10:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 10,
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

### Admin Dashboard

`GET /api/v1/dashboard/admin`

Role: `CONTENT_ADMIN`

```json
{
  "data": {
    "overview": {
      "totalUsers": 9,
      "totalCandidates": 5,
      "totalSessions": 4,
      "totalEvaluations": 2
    },
    "questionBank": {
      "totalQuestions": 12,
      "activeQuestions": 10,
      "draftQuestions": 1,
      "archivedQuestions": 1,
      "byCategory": [
        {
          "category": "TECHNICAL",
          "count": 6
        }
      ],
      "byDifficulty": [
        {
          "difficulty": "MEDIUM",
          "count": 7
        }
      ]
    },
    "platformActivity": {
      "completedSessions": 3,
      "activeSessions": 1,
      "submittedResponses": 9,
      "feedbackReports": 2,
      "practiceTasks": 5
    }
  },
  "meta": {
    "requestId": "request-id"
  },
  "error": null
}
```

## Aggregation Strategy

Coach dashboard:

- Assigned candidates: distinct `FeedbackReport.candidateId` for the coach.
- Evaluations completed: `Evaluation` count for assigned candidates with a real score.
- Pending reviews: evaluated sessions for assigned candidates without a feedback report from the coach.
- Average candidate score: aggregate average of assigned candidates' `Evaluation.percentage`.
- Recent activity: merged real `FeedbackReport` and `Evaluation` records.

Admin dashboard:

- Total users and candidates: `User` counts excluding soft-deleted users.
- Sessions and evaluations: direct table counts.
- Question bank statistics: `Question` counts and `groupBy` category/difficulty.
- Platform activity: completed/active sessions, submitted responses, feedback reports, and practice tasks.

Dashboard views create `AuditLog` records with `AuditAction.VIEW`.

## Testing Checklist

- Coach role can access `/dashboard/coach`.
- Non-coach roles cannot access `/dashboard/coach`.
- Content admin can access `/dashboard/admin`.
- Non-content-admin roles cannot access `/dashboard/admin`.
- Coach assigned candidate count matches distinct assigned feedback report candidates.
- Coach pending reviews are calculated from real evaluations and coach reports.
- Coach average score matches assigned candidates' evaluations.
- Coach recent activities contain only assigned/coach-related records.
- Admin user/candidate/session/evaluation totals match database counts.
- Question bank statistics exclude soft-deleted questions.
- Platform activity metrics match persisted records.
- Dashboard reads create audit log entries with action `VIEW`.
- No metric is hardcoded or generated.

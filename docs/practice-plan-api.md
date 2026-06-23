# Practice Plan Module

## Folder Structure

```text
src/modules/practice-plan/
├── controllers/practice-plan.controller.ts
├── dto/practice-plan.dto.ts
├── repositories/practice-plan.repository.ts
├── routes/practice-plan.routes.ts
├── services/practice-plan.service.ts
└── validators/practice-plan.validators.ts
```

## API Contract

### Generate practice plan

`POST /api/v1/interview-sessions/:sessionId/practice-plan`

- Auth: Candidate
- Generates tasks only from stored `Evaluation.weaknesses`, `Evaluation.suggestions`, and saved feedback question data.
- Does not create duplicate tasks for the same session/title.

### View practice plan

`GET /api/v1/practice-plan`

- Auth: Candidate
- Returns all tasks owned by the authenticated candidate plus progress counts.

### Update practice task

`PATCH /api/v1/practice-plan/:taskId`

```json
{
  "status": "COMPLETED",
  "dueDate": "2026-06-23T10:00:00.000Z"
}
```

- Auth: Candidate
- Candidates can update only their own tasks.
- Supported statuses: `PENDING`, `IN_PROGRESS`, `COMPLETED`.

## Example Response

```json
{
  "data": {
    "progress": {
      "totalTasks": 3,
      "pendingTasks": 2,
      "inProgressTasks": 0,
      "completedTasks": 1,
      "progressPercentage": 33
    },
    "tasks": [
      {
        "id": "uuid",
        "candidateId": "uuid",
        "sessionId": "uuid",
        "title": "Improve examples: Add more examples",
        "description": "Weak area: Add more examples. Practice focus: Use concrete examples from projects.",
        "category": "Examples",
        "priority": "HIGH",
        "status": "PENDING",
        "dueDate": "2026-06-19T10:00:00.000Z",
        "completedAt": null,
        "createdAt": "2026-06-16T10:00:00.000Z",
        "updatedAt": "2026-06-16T10:00:00.000Z"
      }
    ]
  },
  "meta": {
    "requestId": "request-id"
  },
  "error": null
}
```

## Testing Checklist

- Candidate can generate a plan only for their own evaluated session.
- Generation fails when evaluation does not exist.
- Generation fails when no real weaknesses exist.
- Repeated generation does not create duplicate tasks.
- Candidate can view only their own practice plan.
- Candidate can mark own task as `COMPLETED`.
- Completing a task sets `completedAt`.
- Moving a task away from `COMPLETED` clears `completedAt`.
- Non-candidate roles cannot access practice-plan APIs.
- Audit logs are created for generation and task updates.

# Interview Session Setup API

## Endpoint

```http
POST /api/v1/interview-session/setup
Authorization: Bearer <candidate-access-token>
Content-Type: application/json
```

## Request

```json
{
  "interviewType": "Technical",
  "targetRole": "Backend Developer",
  "difficulty": "Medium",
  "language": "English",
  "templateId": "template-uuid"
}
```

## Response

Creates an `InterviewSession` in `PENDING` state.

```json
{
  "data": {
    "id": "session-uuid",
    "candidateId": "candidate-uuid",
    "templateId": "template-uuid",
    "status": "PENDING",
    "startedAt": null,
    "completedAt": null,
    "duration": 45,
    "score": null,
    "language": "English",
    "targetRole": "Backend Developer",
    "difficulty": "MEDIUM",
    "totalQuestions": 3,
    "template": {
      "id": "template-uuid",
      "title": "Backend Developer Technical Mock",
      "interviewType": "Technical"
    },
    "questions": []
  },
  "meta": {},
  "error": null
}
```

## Validation Flow

1. Candidate must be authenticated.
2. Template must be published and not deleted.
3. Request `interviewType`, `targetRole`, and `difficulty` must match the selected template.
4. Template must contain active, non-deleted questions.
5. Session is created with `PENDING` status.
6. Audit log is written for session creation.

## Lifecycle

```text
PENDING -> IN_PROGRESS -> COMPLETED
PENDING -> CANCELLED
IN_PROGRESS -> CANCELLED
```

Only setup is implemented in this module. Starting, answering, completing, and scoring are handled by later interview session modules.

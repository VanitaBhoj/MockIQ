# Interview Arena Runtime API

These endpoints run an already-created candidate interview session question by question.

## Endpoints

```text
POST /api/v1/interview-session/:sessionId/start
GET  /api/v1/interview-session/:sessionId/current-question
POST /api/v1/interview-session/:sessionId/next
POST /api/v1/interview-session/:sessionId/complete
GET  /api/v1/interview-session/:sessionId/progress
```

All endpoints require:

```http
Authorization: Bearer <candidate-access-token>
```

## Start Session

```http
POST /api/v1/interview-session/:sessionId/start
```

Valid only when the session is `PENDING`. Sets:

```text
status = IN_PROGRESS
startedAt = now
currentQuestionOrder = 1
```

## Current Question

```http
GET /api/v1/interview-session/:sessionId/current-question
```

Returns the session runtime state and the current ordered question.

## Next Question

```http
POST /api/v1/interview-session/:sessionId/next
```

Moves `currentQuestionOrder` forward. If the session is already on the final question, the session is auto-completed.

## Complete Session

```http
POST /api/v1/interview-session/:sessionId/complete
```

Marks the session completed manually.

## Progress

```http
GET /api/v1/interview-session/:sessionId/progress
```

Returns:

```json
{
  "id": "session-id",
  "status": "IN_PROGRESS",
  "currentQuestionOrder": 2,
  "totalQuestions": 3,
  "answeredQuestions": 1,
  "remainingTimeSeconds": 2410,
  "progressPercentage": 33,
  "isComplete": false
}
```

## Lifecycle Validation

```text
PENDING -> IN_PROGRESS
IN_PROGRESS -> COMPLETED
PENDING/IN_PROGRESS -> CANCELLED later
```

Runtime endpoints reject:

- Sessions owned by another candidate.
- Completed sessions.
- Cancelled sessions.
- Current/next/complete before start.
- Sessions with no active template questions.

## Testing Checklist

- [ ] Candidate can start own pending session.
- [ ] Candidate cannot start another candidate's session.
- [ ] Current question returns order 1 after start.
- [ ] Next question increments order.
- [ ] Next on final question completes the session.
- [ ] Progress returns answered count from `Response` rows.
- [ ] Remaining time decreases after start.
- [ ] Completed sessions reject current/next/start.
- [ ] Cancelled sessions reject runtime access.
- [ ] Audit logs are created for start, next, and complete.

# Response Capture API

Stores candidate answers for questions in an active interview session.

## Endpoints

```text
POST  /api/v1/interview-sessions/:sessionId/responses
PATCH /api/v1/interview-sessions/:sessionId/responses/:responseId
GET   /api/v1/interview-sessions/:sessionId/responses
```

All endpoints require:

```http
Authorization: Bearer <candidate-access-token>
```

## Create Draft Response

```http
POST /api/v1/interview-sessions/:sessionId/responses
Content-Type: application/json
```

```json
{
  "questionId": "question-uuid",
  "answerText": "My draft answer...",
  "status": "Draft",
  "timeTakenSeconds": 42
}
```

## Submit Final Response

```json
{
  "questionId": "question-uuid",
  "answerText": "My final answer...",
  "status": "Submitted",
  "timeTakenSeconds": 120
}
```

## Update Draft / Submit Final

```http
PATCH /api/v1/interview-sessions/:sessionId/responses/:responseId
Content-Type: application/json
```

```json
{
  "answerText": "Updated final answer",
  "status": "Submitted",
  "timeTakenSeconds": 150
}
```

Submitted responses cannot be edited again.

## List Responses

```http
GET /api/v1/interview-sessions/:sessionId/responses
```

## Validation Rules

- Candidate must own the session.
- Session must be `IN_PROGRESS` for create/update.
- Question must belong to the session's template.
- Question must be active and not deleted.
- One response per session/question.
- Draft responses are editable.
- Submitted responses are locked.
- Session auto-completes after all template questions have submitted responses.

## Testing Checklist

- [ ] Candidate can save a draft for current session question.
- [ ] Candidate can update draft answer.
- [ ] Candidate can submit a draft as final.
- [ ] Candidate cannot edit submitted response.
- [ ] Candidate cannot create duplicate response for same question.
- [ ] Candidate cannot answer a question outside the session template.
- [ ] Candidate cannot answer another candidate's session.
- [ ] Candidate cannot answer before session start.
- [ ] Candidate cannot answer after completion/cancellation.
- [ ] All submitted answers auto-complete the session.
- [ ] Audit logs are created for response create/update and auto-completion.

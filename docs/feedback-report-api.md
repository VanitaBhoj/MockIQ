# Feedback Report API

Generates readable feedback from stored deterministic evaluation data. No AI is used.

## Endpoints

```text
POST /api/v1/interview-sessions/:sessionId/feedback-report
GET  /api/v1/interview-sessions/:sessionId/feedback-report
```

## Permissions

| Role | Generate | View |
|---|---:|---:|
| Candidate | Own sessions | Own reports |
| Coach | No | Assigned reports only |
| Placement Officer | Permitted sessions | Permitted reports |
| Content Admin | No | No |

## Generate Report

```http
POST /api/v1/interview-sessions/:sessionId/feedback-report
Authorization: Bearer <candidate-token>
Content-Type: application/json

{}
```

The report requires an existing evaluation.

## Example Response

```json
{
  "data": {
    "id": "report-id",
    "sessionId": "session-id",
    "evaluationId": "evaluation-id",
    "candidateId": "candidate-id",
    "coachId": null,
    "summary": "You scored 78% in this mock interview. Your performance is strong and close to interview-ready.",
    "strengths": ["Good coverage of expected keywords."],
    "weaknesses": ["Some answers need more detail and structure."],
    "suggestions": ["Use concrete examples and mention tradeoffs where relevant."],
    "questionFeedback": [
      {
        "questionId": "question-id",
        "questionTitle": "Explain REST API fundamentals",
        "order": 1,
        "score": 82,
        "maxScore": 100,
        "feedback": "Strong answer. Keep the structure and keyword coverage consistent."
      }
    ],
    "coachFeedback": null
  },
  "meta": {},
  "error": null
}
```

## Testing Checklist

- [ ] Candidate can generate report after evaluation exists.
- [ ] Candidate cannot generate report before evaluation.
- [ ] Candidate can view only own report.
- [ ] Coach can view assigned report through `FeedbackReport.coachId`.
- [ ] Coach cannot generate report.
- [ ] Placement officer can view permitted reports.
- [ ] Content admin cannot access feedback reports.
- [ ] Report content is generated from stored evaluation data.
- [ ] Question-wise feedback is stored and returned.
- [ ] Audit log is created on report generation.

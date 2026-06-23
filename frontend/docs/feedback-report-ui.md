# Feedback Report UI

## Folder Structure

- `src/features/feedback-report/api`: API service and TanStack Query hooks.
- `src/features/feedback-report/types`: evaluation, feedback report, question feedback, and communication feedback types.
- `src/features/feedback-report/components`: page controller, score cards, Recharts score breakdown, report lists, question feedback, communication feedback, generate-report state, and skeleton.

## API Service

- `GET /api/v1/interview-sessions/:sessionId/evaluation`
- `GET /api/v1/interview-sessions/:sessionId/feedback-report`
- `POST /api/v1/interview-sessions/:sessionId/feedback-report`
- `POST /api/v1/ai/communication-feedback`

The communication-feedback service method is typed, but the page does not call it unless full question text and candidate answer are available. Current evaluation/report DTOs do not expose those inputs.

## Report Components

- Overall score card uses backend `percentage`, `totalScore`, and `maxScore`.
- Score breakdown chart aggregates real component scores from `questionScores`.
- Strengths, weaknesses, and suggestions render report data first, falling back to evaluation arrays.
- Question-wise feedback combines evaluation question scores with generated report feedback.
- Evaluation explanation uses the generated report summary and backend evaluation status.

## Generate Report Flow

If `GET /feedback-report` returns `FEEDBACK_REPORT_NOT_FOUND`, the page shows a generate-report state. The button calls `POST /feedback-report`, invalidates the report query, and shows the generated report after refetch.

## Communication Feedback UI

The AI communication endpoint requires:

- full question text
- candidate answer
- interview type
- difficulty
- target role

The report and evaluation payloads do not include all of those values. The UI shows this limitation clearly and does not fabricate communication scores or send incomplete AI requests.

## Testing Checklist

- Load `/reports/[sessionId]` for a session with evaluation and report.
- Load a session with evaluation but no report and confirm the generate button appears.
- Generate a report and confirm the report refetches.
- Confirm scores, strengths, weaknesses, suggestions, and question feedback match backend payloads.
- Confirm empty states appear for missing arrays or missing component scores.
- Confirm evaluation load errors and report load errors show retry controls.
- Confirm communication-feedback limitation is visible when answer text/question text are unavailable.
- Confirm the practice-plan link is visible.
- Confirm mobile layout stacks cleanly.

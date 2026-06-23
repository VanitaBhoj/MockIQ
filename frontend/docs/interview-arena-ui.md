# Interview Arena UI

## Folder Structure

- `src/features/interview-arena/api`: API service and TanStack Query hooks.
- `src/features/interview-arena/types`: runtime session, question, response, progress, and code-run result types.
- `src/features/interview-arena/hooks`: session countdown hook.
- `src/features/interview-arena/utils`: local browser runner for JavaScript/TypeScript code snippets.
- `src/features/interview-arena/components`: arena page controller, timer, progress tracker, question panel, answer editor, exit dialog, and skeleton.

## API Integration Layer

The UI uses only backend session data for interview state:

- `POST /api/v1/interview-sessions/:sessionId/start`
- `GET /api/v1/interview-sessions/:sessionId/current-question`
- `POST /api/v1/interview-sessions/:sessionId/responses`
- `PATCH /api/v1/interview-sessions/:sessionId/responses/:responseId`
- `POST /api/v1/interview-sessions/:sessionId/next`
- `GET /api/v1/interview-sessions/:sessionId/progress`
- `POST /api/v1/interview-sessions/:sessionId/complete`

The existing backend `GET /api/v1/interview-sessions/:sessionId/responses` route is also used to restore saved drafts and submitted answers after refresh.

## Timer Strategy

- The timer does not start on page load.
- The timer starts only after backend progress/current-question state reports `IN_PROGRESS` and `startedAt`.
- Initial remaining time comes from backend `remainingTimeSeconds`.
- The frontend countdown is display-only between server refreshes.
- When local time reaches zero, the UI refreshes backend progress; it does not fabricate completion or submit answers on its own.

## Progress Tracking

- Progress percentage, answered count, total questions, current order, and completion state come from backend progress/current-question responses.
- No fake progress values are generated.

## Question Rendering

- `TEXT`: standard answer editor.
- `MCQ`: text editor for selected option plus reasoning, because the backend stores `answerText`.
- `CODING`: language selector, code-oriented editor, Run Code button, output panel, draft save, and final submit.

## Coding Editor Integration

No backend code-execution endpoint exists in the provided API list or current repo. The Run Code button executes JavaScript/TypeScript snippets in a browser Worker with a timeout and real output. Other languages clearly report that a backend runner is required.

## Draft Save Workflow

1. Current answer text is loaded from `GET /responses` for the current question.
2. Save draft creates a response when none exists.
3. Save draft patches the existing draft when one exists.
4. Submitted responses are locked, matching backend rules.

## Completion Workflow

- Candidate can manually complete through `POST /complete`.
- Submitting all answers may auto-complete according to backend rules.
- Timer expiry is resolved by refreshing backend progress/current-question, allowing backend rules to decide session state.

## Testing Checklist

- Load a pending session and confirm the timer says `Not started`.
- Click Start and confirm `/start`, `/progress`, `/current-question`, and `/responses` are used.
- Refresh an active session and confirm saved draft text returns from backend.
- Save a draft, refresh, and confirm the draft is preserved.
- Submit an answer and confirm the editor locks for that question.
- Try Next before submit and confirm the UI blocks it.
- Move to next question and confirm backend current question/progress update.
- Test text, coding, and MCQ question types.
- Run JavaScript code and confirm real output appears.
- Select Python/Java/C++ and confirm unsupported execution is reported without fake output.
- Complete the session and confirm completed state renders.
- Simulate network failures and confirm retry/error UI is shown.

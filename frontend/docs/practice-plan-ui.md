# Practice Plan UI

## Folder Structure

- `src/features/practice-plan/api`: API service and TanStack Query hooks.
- `src/features/practice-plan/types`: task, progress, AI generation, and latest evaluated session types.
- `src/features/practice-plan/components`: page controller, progress summary, filters, task list, task card, AI generation panel, and skeleton.

## API Service

- `GET /api/v1/practice-plan`
- `PATCH /api/v1/practice-plan/:taskId`
- `POST /api/v1/ai/practice-plan/:sessionId`

The page also reads the existing score trend endpoint to discover the latest evaluated session id when the URL does not include `sessionId`.

## Task List Components

Tasks render from backend records only. Cards show title, description, category, priority, status, due date, and completion date.

## Filters

Status filters:

- All
- Pending
- In progress
- Completed

Priority filters:

- All
- High
- Medium
- Low

## Progress Summary

Progress percentage and task counts come from the backend `progress` object. The UI does not calculate or hardcode roadmap progress.

## AI Generation Flow

1. Prefer `sessionId` from `/practice-plan?sessionId=...`.
2. Otherwise use the latest evaluated session id from real score-trend data.
3. Candidate clicks Generate from evaluation.
4. UI calls `POST /api/v1/ai/practice-plan/:sessionId`.
5. Backend saves tasks and may return deterministic fallback tasks if AI fails.
6. UI refetches `GET /practice-plan`.

## Testing Checklist

- Load `/practice-plan` with existing backend tasks.
- Confirm progress and counts match backend response.
- Filter by status and priority.
- Mark a pending task as in progress.
- Mark a task as completed.
- Load with no tasks and confirm empty state.
- Open `/practice-plan?sessionId=<evaluated-session-id>` and generate a plan.
- Generate without URL session id after a scored interview exists.
- Confirm fallback generation is surfaced when backend returns `fallbackUsed`.
- Confirm API errors show toast or retry UI.

# Interview Setup UI

## Feature Folder Structure

- `src/features/interview-setup/api`: API service and TanStack Query hooks.
- `src/features/interview-setup/types`: backend response and request types.
- `src/features/interview-setup/schemas`: Zod form validation schema.
- `src/features/interview-setup/components`: page content, setup form, template cards, adaptive mode panel, and loading skeleton.

## API Service

- `GET /api/v1/interview-templates` loads published templates only.
- `GET /api/v1/questions` checks visible question-bank availability without blocking candidates when permissions deny direct access.
- `POST /api/v1/interview-session/setup` creates the real session from the selected template.
- `POST /api/v1/ai/generate-questions` runs only when adaptive AI mode is selected.

## Validation

The setup form uses React Hook Form with `interviewSetupSchema`:

- `interviewType`, `targetRole`, `difficulty`, `language`, and `templateId` are required.
- `templateId` must be a UUID.
- `mode` must be `QUESTION_BANK` or `ADAPTIVE_AI`.
- Adaptive question count is limited to 1-10.

## Session Creation Flow

1. Load published templates from the backend.
2. Candidate selects interview type, target role, difficulty, language, template, and mode.
3. Selecting a template aligns the submitted type, role, and difficulty with the backend template contract.
4. In adaptive mode, the UI first calls AI question generation.
5. If adaptive generation fails, the UI shows an info toast and continues with normal template-based session creation.
6. On successful session creation, the user is redirected to `/interview/session/[sessionId]`.

## Fallback Logic

Adaptive AI is optional. AI failure does not block the candidate from starting an interview because the session setup endpoint still uses the selected published template. The backend remains the source of truth for template availability, permissions, and session creation.

## Testing Checklist

- Load `/interview/setup` while authenticated.
- Confirm loading skeleton appears while templates fetch.
- Confirm empty state appears when no published templates are returned.
- Select a template and confirm role, interview type, and difficulty update.
- Submit in question-bank mode and confirm redirect to `/interview/session/[sessionId]`.
- Submit in adaptive mode and confirm `/ai/generate-questions` is called before setup.
- Simulate AI failure and confirm normal setup still runs.
- Confirm backend validation errors are shown and no mock templates or fake questions are rendered.
- Confirm mobile layout stacks cleanly.

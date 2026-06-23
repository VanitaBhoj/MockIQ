# Question Bank UI

## 1. Question Bank Feature Folder Structure

```text
src/features/questions/
├── api/
│   ├── question.queries.ts
│   └── question.service.ts
├── components/
│   ├── create-question-page-content.tsx
│   ├── edit-question-page-content.tsx
│   ├── question-bank-page-content.tsx
│   ├── question-detail-card.tsx
│   ├── question-filters.tsx
│   ├── question-form.tsx
│   ├── question-list.tsx
│   ├── question-list-skeleton.tsx
│   ├── question-pagination.tsx
│   └── question-permission-state.tsx
├── constants/
│   └── question-options.ts
├── lib/
│   └── question-permissions.ts
├── schemas/
│   └── question.schema.ts
└── types/
    └── question.types.ts
```

## 2. API Service

`question.service.ts` uses only real backend APIs:

- `POST /questions`
- `GET /questions`
- `GET /questions/:id`
- `PATCH /questions/:id`
- `DELETE /questions/:id`

## 3. Types

`question.types.ts` mirrors backend DTOs for question records, filters, list pagination, create payloads, and update payloads.

## 4. Zod Schemas

`question.schema.ts` validates create/edit form values and maps comma-separated keywords/tags into backend `string[]` arrays.

## 5. List Page

`/questions` renders `QuestionBankPageContent` with search, filters, pagination, list rows, permission-aware actions, and an inline detail panel.

## 6. Create Page

`/questions/new` is available to content admins in the UI and submits through `POST /questions`.

## 7. Edit Page

`/questions/[questionId]/edit` loads the question through `GET /questions/:id` and updates through `PATCH /questions/:id`.

## 8. Detail View

The list page includes `QuestionDetailCard`, showing the full prompt, expected answer, keywords, tags, and metadata from the selected backend question.

## 9. Search, Filter, Pagination Components

Implemented:

- `QuestionFilters`
- `QuestionPagination`
- category, difficulty, and type filters
- search query
- backend-driven pagination metadata

## 10. Testing Checklist

- Candidate sees permission-denied state.
- Coach can read question list and details only.
- Placement officer can read question list and details only.
- Content admin sees create, edit, and archive actions.
- List uses `GET /questions` only.
- Detail/edit use `GET /questions/:id`.
- Create uses `POST /questions`.
- Edit uses `PATCH /questions/:id`.
- Archive uses `DELETE /questions/:id`.
- Search and filters update backend query params.
- Pagination uses backend pagination metadata.
- Empty state appears when no records match filters.
- Loading skeleton appears while fetching.
- Backend errors render through retry/error UI or toast.
- Form validation prevents invalid create/edit payloads.

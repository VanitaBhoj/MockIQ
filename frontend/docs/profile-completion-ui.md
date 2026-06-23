# Profile Completion UI

## 1. Profile Feature Folder Structure

```text
src/features/profile/
├── api/
│   ├── profile.queries.ts
│   └── profile.service.ts
├── components/
│   ├── profile-completion-card.tsx
│   ├── profile-form.tsx
│   └── profile-page-content.tsx
├── lib/
│   └── profile-completion.ts
├── schemas/
│   └── profile.schema.ts
└── types/
    └── profile.types.ts
```

## 2. Profile API Service

`profile.service.ts` uses only real backend endpoints:

- `GET /profile`
- `PATCH /profile`

## 3. Profile Types

`profile.types.ts` mirrors the backend profile DTO, including `candidateProfile.profileCompletion`.

## 4. Profile Zod Schema

`profile.schema.ts` validates form inputs with Zod and converts comma-separated skills into the backend `string[]` shape during submit.

## 5. Profile Form Components

`profile-form.tsx` uses React Hook Form, Zod resolver, backend error rendering, loading state, disabled unsupported fields, and a save mutation.

## 6. Profile Completion Component

`profile-completion-card.tsx` displays completion percentage, progress bar, completed state, and missing fields.

## 7. Profile Page Implementation

`/profile` renders `ProfilePageContent`, which fetches profile data through TanStack Query and passes real data into the completion card and form.

## 8. States

- Loading: `LoadingState`
- Empty: `EmptyState`
- Error: `ErrorState` with retry
- Success: toast after mutation success
- Backend errors: rendered in the form and toast

## 9. Testing Checklist

- Unauthenticated users are redirected to `/login`.
- Profile loads from `GET /profile`.
- Loading state appears while fetching.
- Error state appears when fetch fails.
- Empty state appears if no profile payload is returned.
- Form initializes from backend values only.
- Validation errors appear before submit.
- Skills are submitted as an array.
- Blank optional fields are submitted as `null`.
- Save calls `PATCH /profile`.
- Success toast appears after update.
- Backend errors appear properly.
- Completion percentage and missing fields reflect backend profile data.

## Backend Contract Note

The current backend profile API does not expose separate phone number, degree, branch, graduation year, or resume URL fields. The UI does not submit unsupported fields. Education is represented through the backend `education` field, and resume availability is shown only from available profile data.

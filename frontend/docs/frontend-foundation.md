# Frontend Foundation

## 1. Folder Structure

The frontend lives in `frontend/` to keep the existing Express backend package isolated.

```text
frontend/src/
├── app/
├── components/
│   ├── ui/
│   ├── layout/
│   ├── common/
│   └── feedback/
├── features/
├── hooks/
├── services/
├── providers/
├── lib/
├── types/
├── schemas/
├── store/
├── constants/
└── styles/
```

## 2. Installation Commands

```bash
cd frontend
npm install
npm run dev
```

Useful verification commands:

```bash
npm run typecheck
npm run build
```

## 3. Provider Setup

`src/app/layout.tsx` mounts `AppProviders`.

`AppProviders` includes:

- TanStack Query `QueryClientProvider`
- Auth provider skeleton
- Sonner toast system

## 4. API Client Setup

`src/services/api-client.ts` configures Axios with:

- `NEXT_PUBLIC_API_BASE_URL`
- Bearer token injection from local storage
- standard API response unwrapping
- normalized API errors

Components call feature services, not raw backend endpoints.

## 5. Route Architecture

Public routes:

- `/`
- `/login`
- `/register`

Protected route group:

- `/dashboard`
- `/profile`
- `/interview/setup`
- `/interview/session/[sessionId]`
- `/reports/[sessionId]`
- `/practice-plan`
- `/admin`

`src/app/(protected)/layout.tsx` wraps protected pages with `ProtectedRoute` and `AppShell`.

## 6. Component Architecture

Reusable primitives:

- `components/ui`: ShadCN-style Button, Card, Input, Label, Textarea
- `components/layout`: header, sidebar, shell, page header, protected route
- `components/common`: loading, error, empty states
- `components/feedback`: toast helpers

Feature code starts under `features/`, with auth forms implemented as the first feature slice.

## 7. Complete Implementation

The current implementation is a production-ready frontend foundation with no mock dashboard data, no hardcoded metrics, no fake charts, and no AI UI. Route shells are intentionally data-empty until wired to backend services.

# Authentication UI

## 1. Auth Folder Structure

```text
src/
├── app/(auth)/
│   ├── forgot-password/
│   ├── login/
│   ├── register/
│   └── reset-password/
├── components/layout/
│   ├── logout-button.tsx
│   ├── protected-route.tsx
│   └── public-only-route.tsx
├── features/auth/components/
├── hooks/use-auth-actions.ts
├── lib/auth-routing.ts
├── lib/auth-token-storage.ts
├── providers/auth-provider.tsx
├── schemas/auth.schema.ts
└── services/auth.service.ts
```

## 2. Auth Schemas

`schemas/auth.schema.ts` contains Zod schemas for login, register, forgot password, and reset password. Register/reset password validation mirrors backend password rules.

## 3. Auth API Service

`services/auth.service.ts` uses only backend auth APIs:

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/logout`
- `POST /auth/refresh-token`
- `GET /auth/me`

Forgot/reset password pages do not call fake endpoints because the backend does not expose those APIs yet.

## 4. Auth Provider Implementation

`AuthProvider` hydrates from session-scoped token storage, loads the current user through `/auth/me`, refreshes tokens through `/auth/refresh-token`, and clears state on failure.

## 5. Login Page

`/login` uses React Hook Form, Zod validation, TanStack Query mutation state, backend error rendering, redirect query support, and role-based fallback redirect.

## 6. Register Page

`/register` creates candidate accounts through the backend register endpoint and redirects by role after session creation.

## 7. Forgot Password Page

`/forgot-password` includes a validated email form and reports that backend password recovery is unavailable until an API exists.

## 8. Reset Password Page

`/reset-password` includes token, password, and confirm-password validation and reports that backend reset is unavailable until an API exists.

## 9. Protected Route Implementation

`ProtectedRoute` redirects unauthenticated users to `/login?redirect=<current-path>`. `PublicOnlyRoute` prevents authenticated users from visiting login/register/recovery pages.

## 10. Logout Implementation

`LogoutButton` calls the real backend logout API with the stored refresh token, clears local auth state, and redirects to `/login`.

## 11. Testing Checklist

- Login validates email and password.
- Register validates backend-compatible password rules.
- Backend validation errors render in forms.
- Login stores returned tokens in session storage.
- Login honors safe internal `redirect` query param.
- Login falls back to role-based redirect.
- Logged-in users are redirected away from `/login` and `/register`.
- Unauthenticated users are redirected from protected routes to `/login`.
- Refresh token rotation is attempted after 401 responses.
- Logout calls `/auth/logout`, clears tokens, and redirects.
- Forgot/reset forms validate input without fake API calls.
- Production build passes.

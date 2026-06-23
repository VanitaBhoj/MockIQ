# Coach And Admin Dashboard UI

## Folder Structure

- `src/features/operational-dashboard/api`: coach/admin dashboard services and TanStack Query hooks.
- `src/features/operational-dashboard/types`: coach/admin response types and operational activity type.
- `src/features/operational-dashboard/components`: permission state, skeleton, metric card, activity list, coach page, admin page.
- `src/features/operational-dashboard/components/charts`: Recharts components for question bank and platform activity.
- `src/app/(protected)/coach/dashboard/page.tsx`: coach dashboard route.
- `src/app/(protected)/admin/page.tsx`: admin dashboard route.

## API Services

- `GET /api/v1/dashboard/coach`
- `GET /api/v1/dashboard/admin`

The backend remains the final permission authority. The frontend also gates requests by the hydrated auth role to avoid wrong-role dashboard calls.

## Coach Dashboard Components

- Assigned candidates metric.
- Pending reviews metric.
- Completed evaluations metric.
- Average candidate score metric.
- Recent activity list.

## Admin Dashboard Components

- Total users, candidates, sessions, and evaluations.
- Question bank totals.
- Questions by category chart.
- Questions by difficulty chart.
- Questions by status chart.
- Platform activity chart.
- Audit summary limitation state because the current admin dashboard API does not return audit summary data.

## Permission Handling

- `/coach/dashboard` requires `COACH`.
- `/admin` requires `CONTENT_ADMIN`.
- Wrong roles see a permission denied state.
- Backend `403` errors are still shown if returned.

## Testing Checklist

- Sign in as Coach and load `/coach/dashboard`.
- Sign in as non-Coach and confirm permission denied on `/coach/dashboard`.
- Sign in as Content Admin and load `/admin`.
- Sign in as non-Content Admin and confirm permission denied on `/admin`.
- Confirm all metrics match backend dashboard responses.
- Confirm empty recent activity renders for coaches with no assignments.
- Confirm charts render only from real question/platform aggregates.
- Confirm API errors show retry controls.
- Confirm responsive layout stacks cleanly on mobile.

# Candidate Dashboard UI

## 1. Dashboard Feature Folder Structure

```text
src/features/dashboard/
├── api/
│   ├── dashboard.queries.ts
│   └── dashboard.service.ts
├── components/
│   ├── charts/
│   │   ├── interview-activity-chart.tsx
│   │   └── score-trend-chart.tsx
│   ├── dashboard-page-content.tsx
│   ├── dashboard-skeleton.tsx
│   ├── practice-progress-card.tsx
│   ├── profile-reminder.tsx
│   ├── recent-activity-list.tsx
│   ├── recommended-next-action.tsx
│   ├── summary-card.tsx
│   └── welcome-section.tsx
├── lib/
│   └── dashboard-format.ts
└── types/
    └── dashboard.types.ts
```

## 2. Dashboard API Service

`dashboard.service.ts` uses only real backend endpoints:

- `GET /dashboard/candidate`
- `GET /analytics/score-trend`
- `GET /analytics/interview-trend`
- `GET /analytics/practice-progress`

## 3. Dashboard Types

`dashboard.types.ts` mirrors the backend candidate dashboard and analytics DTOs.

## 4. Dashboard Components

Implemented welcome, profile reminder, interview summary cards, score summary cards, practice progress, recent activity, and recommended next action.

## 5. Chart Components

Recharts-based charts:

- `ScoreTrendChart`
- `InterviewActivityChart`

Both render empty states when the backend returns no chart points.

## 6. Loading, Empty, Error States

- Loading: `DashboardSkeleton`
- Empty: section-level empty states for charts, activity, and practice progress
- Error: retryable `ErrorState`

## 7. Page Implementation

`/dashboard` renders `DashboardPageContent`, fetches all dashboard data through TanStack Query, and displays only backend-provided values.

## 8. Testing Checklist

- Unauthenticated users are redirected to `/login`.
- Dashboard calls the four real backend endpoints.
- Loading skeletons appear while requests are pending.
- Error state appears with retry when any dashboard request fails.
- Summary cards show backend values only.
- Score chart is empty when score trend has no points.
- Interview activity chart is empty when activity series is all zero.
- Practice progress shows empty state when no tasks exist.
- Recent activity list shows backend activity only.
- Recommended next action is derived from real dashboard state.
- No mock statistics, hardcoded scores, or fake chart data are rendered.
- Page remains responsive on mobile and desktop.

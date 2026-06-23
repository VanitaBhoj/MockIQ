# RBAC Testing Setup

This document defines development test users, permission expectations, and manual verification steps for the MVP RBAC flows.

## Seed Command

```bash
npm run db:seed
```

All seed users use the same development password:

```text
Password123
```

## Test Credentials

| Role | Email | Password |
|---|---|---|
| Candidate | candidate1@interviewiq.dev | Password123 |
| Candidate | candidate2@interviewiq.dev | Password123 |
| Candidate | candidate3@interviewiq.dev | Password123 |
| Candidate | candidate4@interviewiq.dev | Password123 |
| Candidate | candidate5@interviewiq.dev | Password123 |
| Coach | coach1@interviewiq.dev | Password123 |
| Coach | coach2@interviewiq.dev | Password123 |
| Placement Officer | placement@interviewiq.dev | Password123 |

## Role Testing Matrix

| Capability | Candidate | Coach | Placement Officer | Content Admin |
|---|---:|---:|---:|---:|
| Login | Yes | Yes | Yes | Yes |
| View own `/auth/me` | Yes | Yes | Yes | Yes |
| View `/profile` | Own only | Own only | Own only | Own only |
| Update base profile name | Own only | Own only | Own only | Own only |
| Update candidate details | Own only | No | No | No |
| View assigned interview data | No | Assigned only | No | No |
| View analytics data | No | Limited | Yes | No |
| Manage question bank | No | Limited/read-only later | No | Yes |

## Permission Matrix

| Endpoint Area | Required Middleware | Allowed Roles | Ownership Rule |
|---|---|---|---|
| `GET /api/v1/profile` | `authenticate` | All roles | Always uses authenticated user id |
| `PATCH /api/v1/profile` base fields | `authenticate` | All roles | Always uses authenticated user id |
| `PATCH /api/v1/profile` candidate fields | `authenticate` | Candidate | Always uses authenticated user id |
| Future interview review APIs | `authenticate`, `authorizeRoles(COACH)` | Coach | Filter by assigned `FeedbackReport.coachId` |
| Future analytics APIs | `authenticate`, `authorizeRoles(PLACEMENT_OFFICER)` | Placement Officer | Aggregate data only |
| Future question bank write APIs | `authenticate`, `authorizeRoles(CONTENT_ADMIN)` | Content Admin | Created/updated by authenticated admin |

## Seeded Ownership Data

- `candidate1@interviewiq.dev` has a completed backend interview session.
- `coach1@interviewiq.dev` is attached to that session through `FeedbackReport.coachId`.
- The placement test account owns development question fixtures. Admin accounts are created through the public registration flow.
- Candidate profiles are tied by `CandidateProfile.userId`.

## Ownership Validation Tests

### Candidate Can Access Own Profile

1. Login as `candidate1@interviewiq.dev`.
2. Call `GET /api/v1/profile` with the returned access token.
3. Expected: `200`, profile email is `candidate1@interviewiq.dev`.

### Candidate Cannot Access Another Candidate Profile

Current API has no `GET /profile/:userId`, so cross-user access is intentionally impossible through routing.

Verification:
1. Login as `candidate1@interviewiq.dev`.
2. Call `GET /api/v1/profile`.
3. Expected: only candidate1 data is returned because the service uses `req.user.id`.

### Candidate Can Update Own Candidate Details

1. Login as `candidate1@interviewiq.dev`.
2. Call `PATCH /api/v1/profile`.
3. Send candidate fields such as `skills`, `preferredRole`, and `targetCompany`.
4. Expected: `200`, updated fields are returned and `profileCompletion` is recalculated.

### Non-Candidate Cannot Update Candidate Details

1. Login as `coach1@interviewiq.dev`.
2. Call `PATCH /api/v1/profile`.
3. Send `{ "preferredRole": "Backend Developer" }`.
4. Expected: `403` with error code `CANDIDATE_PROFILE_ONLY`.

### Coach Assigned Interview Data

Available seeded data:
- `coach1@interviewiq.dev` has an assigned feedback report through `FeedbackReport.coachId`.

When coach interview review APIs are implemented:
1. Login as `coach1@interviewiq.dev`.
2. Request assigned interview attempts.
3. Expected: sees candidate1 seeded session.
4. Login as `coach2@interviewiq.dev`.
5. Expected: does not see coach1 assigned feedback report.

### Placement Officer Analytics

When analytics APIs are implemented:
1. Login as `placement@interviewiq.dev`.
2. Request analytics.
3. Expected: can view aggregate counts and trends, not raw private profile edits.

### Content Admin Question Bank

When testing the question bank:
1. Register an Admin account from `/register`.
2. Create, update, deactivate, and list questions.
3. Expected: write actions are allowed and audit logs are created.
4. Login as a candidate.
5. Expected: question-bank write actions return `403`.

## Useful Login Request

```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "candidate1@interviewiq.dev",
  "password": "Password123"
}
```

Use the returned token:

```http
Authorization: Bearer <accessToken>
```

## RBAC Verification Checklist

- [ ] All seeded users can log in.
- [ ] `/auth/me` returns the correct role for every seeded user.
- [ ] Candidate profile updates recalculate completion percentage.
- [ ] Coach receives `403` when attempting candidate-only profile fields.
- [ ] Placement officer receives `403` when attempting candidate-only profile fields.
- [ ] Content admin receives `403` when attempting candidate-only profile fields.
- [ ] Seeded questions are active and owned by the content admin.
- [ ] Seeded feedback report is assigned to coach1.
- [ ] Audit log exists for seed creation.

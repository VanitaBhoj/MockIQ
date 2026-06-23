# Notifications Module

## Folder Structure

```text
src/modules/notifications/
├── controllers/notification.controller.ts
├── dto/notification.dto.ts
├── repositories/notification.repository.ts
├── routes/notification.routes.ts
├── services/notification.service.ts
└── validators/notification.validators.ts
```

## APIs

### List notifications

`GET /api/v1/notifications?status=UNREAD&page=1&limit=20`

- Auth required.
- Returns only notifications owned by the authenticated user.
- `status` supports `UNREAD` and `READ`.

### Mark notification as read

`PATCH /api/v1/notifications/:notificationId/read`

- Auth required.
- User can mark only their own notification as read.

### Mark all as read

`PATCH /api/v1/notifications/read-all`

- Auth required.
- Marks all unread notifications for the authenticated user as read.

## Example Response

```json
{
  "data": {
    "notifications": [
      {
        "id": "uuid",
        "userId": "uuid",
        "title": "Evaluation generated",
        "message": "Your rule-based interview evaluation is ready to review.",
        "type": "EVALUATION_COMPLETED",
        "status": "UNREAD",
        "relatedEntityType": "Evaluation",
        "relatedEntityId": "uuid",
        "readAt": null,
        "createdAt": "2026-06-16T10:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 1,
      "totalPages": 1,
      "hasNextPage": false,
      "hasPreviousPage": false
    }
  },
  "meta": {
    "requestId": "request-id"
  },
  "error": null
}
```

## Notification Event Strategy

- `SESSION_COMPLETED`: created when an interview session reaches `COMPLETED`.
- `EVALUATION_COMPLETED`: created after deterministic evaluation is generated.
- `FEEDBACK_REPORT_AVAILABLE`: created after a feedback report is generated.
- `PRACTICE_PLAN_GENERATED`: created after practice tasks are generated from weaknesses.
- `PRACTICE_TASK_COMPLETED`: created when a task transitions into `COMPLETED`.

Each notification stores `relatedEntityType` and `relatedEntityId` so the frontend can link back to the session, evaluation, report, or task.

## Testing Checklist

- Authenticated user can list only their own notifications.
- `status=UNREAD` returns unread notifications only.
- `status=READ` returns read notifications only.
- Pagination returns correct `page`, `limit`, `total`, and page flags.
- User cannot mark another user notification as read.
- Marking one notification as read sets `status=READ` and `readAt`.
- Mark all updates only unread notifications owned by the current user.
- Session completion creates a session notification.
- Evaluation generation creates an evaluation notification.
- Feedback report generation creates a report notification.
- Practice plan generation creates a practice-plan notification.
- Practice task completion creates a task-completed notification only once per completion transition.
- Read actions create audit log entries.

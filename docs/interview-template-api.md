# Interview Template API

Interview templates combine active questions into reusable interview rounds.

## Status Lifecycle

```text
DRAFT -> PUBLISHED
DRAFT -> ARCHIVED
PUBLISHED -> DRAFT
PUBLISHED -> ARCHIVED
ARCHIVED -> DRAFT
```

Publishing and archiving are handled by `PATCH /api/v1/interview-templates/:id` with a `status` field.

## Permissions

| Role | List | Details | Create | Update | Delete |
|---|---:|---:|---:|---:|---:|
| Content Admin | Yes | Yes | Yes | Yes | Yes |
| Coach | Published only | Published only | No | No | No |
| Placement Officer | Published only | Published only | No | No | No |
| Candidate | Published only | Published only | No | No | No |

## Create Template

```http
POST /api/v1/interview-templates
Authorization: Bearer <content-admin-token>
Content-Type: application/json
```

```json
{
  "title": "Backend Developer Technical Round",
  "description": "Reusable backend interview round for campus candidates.",
  "interviewType": "Technical",
  "targetRole": "Backend Developer",
  "difficulty": "Medium",
  "duration": 45,
  "questionIds": ["question-uuid-1", "question-uuid-2"],
  "status": "Draft"
}
```

## Publish Template

```http
PATCH /api/v1/interview-templates/:id
Authorization: Bearer <content-admin-token>
Content-Type: application/json
```

```json
{
  "status": "Published"
}
```

## Archive Template

```json
{
  "status": "Archived"
}
```

## Validation Strategy

- Question IDs must be unique.
- Questions must exist, be active, and not be soft deleted.
- Active template titles cannot be duplicated.
- `totalQuestions` is derived from `questionIds`.
- Non-content-admin users only see published templates.
- Delete is soft delete: template is archived and `deletedAt` is set.

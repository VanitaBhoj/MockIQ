# Question Bank API

All question bank endpoints require authentication.

## Permissions

| Role | List | Details | Create | Update | Delete |
|---|---:|---:|---:|---:|---:|
| Content Admin | Yes | Yes | Yes | Yes | Yes |
| Coach | Yes | Yes | No | No | No |
| Placement Officer | Yes | Yes | No | No | No |
| Candidate | No | No | No | No | No |

## Create Question

```http
POST /api/v1/questions
Authorization: Bearer <content-admin-token>
Content-Type: application/json
```

```json
{
  "title": "Explain REST API fundamentals",
  "questionText": "Explain REST API fundamentals and how you would design a resource endpoint.",
  "category": "Technical",
  "subCategory": "Backend",
  "difficulty": "Medium",
  "questionType": "Text",
  "expectedAnswer": "A strong answer explains resources, HTTP methods, status codes, and JSON responses.",
  "keywords": ["resource", "HTTP", "status codes"],
  "tags": ["backend", "api", "rest"]
}
```

## List Questions

```http
GET /api/v1/questions?page=1&limit=20&search=rest&category=Technical&difficulty=Medium&questionType=Text&tag=api
Authorization: Bearer <coach-or-placement-or-content-admin-token>
```

Supported query parameters:

```text
page
limit
search
category: Technical | Behavioral | HR | Aptitude | SystemDesign
difficulty: Easy | Medium | Hard
questionType: Text | Coding | MCQ
status: DRAFT | ACTIVE | INACTIVE | ARCHIVED
tag
```

## Get Question Details

```http
GET /api/v1/questions/:id
Authorization: Bearer <coach-or-placement-or-content-admin-token>
```

## Update Question

```http
PATCH /api/v1/questions/:id
Authorization: Bearer <content-admin-token>
Content-Type: application/json
```

```json
{
  "difficulty": "Hard",
  "tags": ["backend", "api", "rest", "design"]
}
```

## Soft Delete Question

```http
DELETE /api/v1/questions/:id
Authorization: Bearer <content-admin-token>
```

Soft delete sets `deletedAt` and archives the question.

## Testing Checklist

- [ ] Content admin can create a question.
- [ ] Content admin can update a question.
- [ ] Content admin can soft delete a question.
- [ ] Content admin can list questions.
- [ ] Coach can list and view question details.
- [ ] Coach receives `403` for create/update/delete.
- [ ] Placement officer can list and view question details.
- [ ] Placement officer receives `403` for create/update/delete.
- [ ] Candidate receives `403` for all question routes.
- [ ] Search by title works.
- [ ] Search by tag works.
- [ ] Filter by category, difficulty, and question type works.
- [ ] Pagination metadata is returned.
- [ ] Audit logs are created for create/update/delete.

# Resume Upload And Resume Analysis AI

## 1. Storage Strategy

Uploads are accepted only from authenticated candidates through `POST /api/v1/resume/upload`.

Storage is private by default:

- `LOCAL_PRIVATE` stores files under `RESUME_LOCAL_STORAGE_DIR`, outside any public Express route.
- `SUPABASE` stores files in a private Supabase Storage bucket using the service role key.
- The API does not return a public file URL.
- `ResumeStorageService.createSignedAccessUrl` supports short-lived Supabase signed access for future private download flows.

## 2. Resume Model Changes

Added `ResumeUpload` for file metadata and `ResumeAnalysis` for AI output and metadata.

The database stores file metadata, storage key, file hash, extracted text hash, extracted text length, and analysis output. It does not store full extracted resume text.

## 3. Upload Middleware

`resumeUploadMiddleware` uses memory-backed `multer` with:

- single field: `resume`
- max size from `RESUME_MAX_FILE_SIZE_BYTES`
- MIME allowlist for PDF, DOC, DOCX
- extension allowlist for `.pdf`, `.doc`, `.docx`
- standard error mapping for invalid type and file size

## 4. Text Extraction Strategy

PDF uses `pdf-parse`. DOCX uses `mammoth.extractRawText`. Legacy DOC uses a conservative printable-text extraction fallback because reliable binary DOC parsing usually needs external conversion tooling.

Extraction must produce at least 50 readable characters before storage and AI analysis continue.

## 5. AI Prompt Design

Prompt version: `v1`

Feature key: `AI_RESUME_ANALYSIS`

The prompt analyzes resumes only for interview preparation. It forbids hiring decisions, eligibility decisions, pass/fail decisions, ranking, and invented resume facts.

## 6. JSON Schema Validation

AI output is validated with Zod:

```json
{
  "summary": "",
  "detectedSkills": [],
  "missingSkills": [],
  "projectStrengths": [],
  "improvementSuggestions": [],
  "recommendedRoles": [],
  "interviewFocusAreas": [],
  "resumeScore": 0
}
```

`resumeScore` is `0..100` and is an interview-preparation signal only.

## 7. Service Implementation

`ResumeService` validates candidate role, validates the file again, extracts text, stores the file privately, persists upload metadata, calls centralized `AIService.generateStructuredOutput`, saves analysis output, and writes audit logs.

AI metadata stored: provider, model, prompt version, timestamp, confidence, correlation ID, and fallback flag.

## 8. Controller Implementation

`ResumeController.uploadResume` returns upload metadata plus analysis. `ResumeController.getAnalysis` returns the candidate-owned latest analysis, or a specific candidate-owned analysis by `resumeUploadId`.

Both use the standard API response format.

## 9. API Examples

Upload:

```http
POST /api/v1/resume/upload
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

Form field:

```text
resume=@candidate-resume.pdf
```

Get latest analysis:

```http
GET /api/v1/resume/analysis
Authorization: Bearer <token>
```

Get analysis for a specific upload:

```http
GET /api/v1/resume/analysis?resumeUploadId=550e8400-e29b-41d4-a716-446655440000
Authorization: Bearer <token>
```

Response shape:

```json
{
  "data": {
    "id": "analysis-id",
    "resumeUploadId": "upload-id",
    "summary": "Interview preparation summary.",
    "detectedSkills": ["TypeScript"],
    "missingSkills": ["System design basics"],
    "projectStrengths": ["Backend project experience is visible."],
    "improvementSuggestions": ["Add measurable project outcomes where possible."],
    "recommendedRoles": ["Backend Developer"],
    "interviewFocusAreas": ["Project deep dives"],
    "resumeScore": 78,
    "createdAt": "2026-06-17T00:00:00.000Z",
    "aiMetadata": {
      "provider": "OPENAI",
      "model": "gpt-...",
      "promptVersion": "v1",
      "timestamp": "2026-06-17T00:00:00.000Z",
      "confidence": 0.82,
      "correlationId": "...",
      "fallbackUsed": false
    }
  },
  "meta": {
    "requestId": "..."
  },
  "error": null
}
```

## 10. Testing Checklist

- Unauthenticated upload is rejected.
- Non-candidate upload is rejected.
- Missing `resume` field returns `RESUME_FILE_REQUIRED`.
- PDF, DOC, and DOCX MIME/extension combinations are accepted.
- Other MIME types and extensions are rejected.
- Oversized files return `RESUME_FILE_TOO_LARGE`.
- Extracted text shorter than 50 characters is rejected.
- File is stored without returning a public URL.
- Upload metadata stores hashes and text length, not full extracted text.
- AI output is Zod-validated.
- AI output with hiring eligibility language is rejected.
- AI failure returns deterministic fallback analysis.
- Analysis is saved with AI metadata.
- Candidate can fetch only their own analysis.
- Audit logs are created for upload/analysis and centralized AI request.

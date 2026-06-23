# AI Service Layer

## Folder Structure

```text
src/ai/
├── controllers/ai-infrastructure.controller.ts
├── dto/ai.dto.ts
├── index.ts
├── prompts/
│   ├── base.prompts.ts
│   └── prompt-registry.ts
├── providers/
│   ├── gemini.provider.ts
│   ├── mock.provider.ts
│   ├── openai.provider.ts
│   ├── provider-factory.ts
│   └── provider-utils.ts
├── repositories/ai-request-log.repository.ts
├── schemas/
│   ├── ai-health.schema.ts
│   └── ai-output.schema.ts
├── services/
│   ├── ai-cost.service.ts
│   ├── ai-retry.service.ts
│   ├── ai.errors.ts
│   └── ai.service.ts
├── types/ai.types.ts
└── validators/ai.validators.ts
```

## Architecture

All future AI features must use `AIService.generateStructuredOutput`.

Required flow:

```text
Input
→ Zod input validation
→ Prompt registry/version
→ AI provider abstraction
→ JSON parsing
→ Zod output schema validation
→ Business rules validation
→ Database write by the calling feature
```

Raw AI output is never trusted. It is stored for audit/debugging, but only schema-validated output should be used by business modules.

## Service Contract

```ts
await aiService.generateStructuredOutput({
  actorId,
  feature: 'FEATURE_NAME',
  prompt,
  input,
  inputSchema,
  outputSchema,
  businessValidator,
  fallbackOutput,
});
```

The result includes:

- `correlationId`
- `provider`
- `model`
- `promptVersion`
- validated `output`
- token `usage`
- `estimatedCostUsd`
- `latencyMs`
- `fallbackUsed`

## Provider Abstraction

Providers implement `AIProviderClient`:

```ts
generate(request: AIProviderRequest): Promise<AIProviderResponse>
```

Current providers:

- `MOCK`: deterministic local fallback.
- `OPENAI`: OpenAI-compatible chat completions HTTP provider.
- `GEMINI`: Gemini-compatible generate content HTTP provider.

Provider/model switching is environment-driven:

```text
AI_PROVIDER=MOCK | OPENAI | GEMINI
AI_MODEL=...
```

## Error Handling

- Provider HTTP errors use `AIProviderError`.
- Timeout errors use `AI_PROVIDER_TIMEOUT`.
- Invalid JSON or schema mismatch uses `AIOutputValidationError`.
- Failures are persisted to `AIRequestLog` with status:
  - `FAILED`
  - `TIMEOUT`
  - `VALIDATION_FAILED`

## Retry Strategy

`AIRetryService` retries retryable provider errors up to:

```text
AI_MAX_RETRIES
```

Backoff is exponential and capped at 2 seconds between attempts.

## Timeout Strategy

Provider calls use `AbortController` with:

```text
AI_TIMEOUT_MS
```

Timeouts are logged as `TIMEOUT`.

## Fallback Strategy

Fallback is controlled by:

```text
AI_FALLBACK_ENABLED=true
```

Calling features may pass a deterministic `fallbackOutput`. If the provider or output validation fails, the fallback output still goes through business validation and is logged as `FALLBACK_USED`.

## Usage Logging and Cost Tracking

Every request creates an `AIRequestLog` row with:

- correlation ID
- actor ID
- feature name
- provider/model
- prompt version
- input hash
- request payload
- raw response
- validated output
- token usage
- estimated cost
- retry count
- latency
- error details

Cost is calculated from:

```text
AI_INPUT_COST_PER_1K_TOKENS_USD
AI_OUTPUT_COST_PER_1K_TOKENS_USD
```

## AI Audit Logging

Each AI request writes an `AuditLog` record with:

- entity type: `AIRequestLog`
- entity ID: correlation ID
- action: `CREATE`
- metadata: feature, status, correlation ID

## Database Objects

Added:

- `AIProvider`
- `AIRequestStatus`
- `AIRequestLog`

Migration:

```text
prisma/migrations/20260616144500_ai_service_layer/migration.sql
```

## Important Boundaries

- No interview/evaluation/question AI feature is implemented yet.
- No public AI feature endpoint is mounted.
- The mock provider is for infrastructure safety only.
- Business modules must persist only validated AI output.

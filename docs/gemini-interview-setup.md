# Gemini setup for adaptive interviews

Adaptive interview generation requires a real AI provider. The default `MOCK` provider is intentionally unable to create interview questions.

## Local configuration

Create a Gemini API key in Google AI Studio. Never put the key in frontend variables, source control, screenshots, or chat messages.

Add these values to the root `.env` file:

```env
AI_PROVIDER=GEMINI
AI_MODEL=gemini-2.5-flash
GEMINI_API_KEY=replace-with-your-private-key
AI_TIMEOUT_MS=60000
AI_MAX_RETRIES=2
```

Use a Gemini model identifier currently enabled for your Google project if the example model is unavailable to that account.

Restart the backend after changing `.env`:

```powershell
npm run dev
```

The key remains backend-only. The browser calls InterviewIQ's authenticated `/api/v1/interviews/generate-questions` endpoint; only the backend calls Gemini.

## Production configuration

Store `GEMINI_API_KEY` in the hosting provider's encrypted secret manager. Configure `AI_PROVIDER` and `AI_MODEL` as server environment variables. Restrict and rotate the key according to the deployment provider's security controls.

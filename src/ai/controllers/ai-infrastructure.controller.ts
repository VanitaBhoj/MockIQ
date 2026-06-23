import { successResponse } from '../../common/api-response.js';
import { env } from '../../config/env.js';
import { asyncHandler } from '../../utils/async-handler.js';
import { listPrompts } from '../prompts/prompt-registry.js';

export class AIInfrastructureController {
  getStatus = asyncHandler(async (req, res) => {
    res.json(
      successResponse(
        {
          provider: env.AI_PROVIDER,
          model: env.AI_MODEL,
          timeoutMs: env.AI_TIMEOUT_MS,
          maxRetries: env.AI_MAX_RETRIES,
          fallbackEnabled: env.AI_FALLBACK_ENABLED,
          registeredPrompts: listPrompts().map((prompt) => ({
            feature: prompt.feature,
            version: prompt.version,
          })),
        },
        { requestId: req.requestId },
      ),
    );
  });
}

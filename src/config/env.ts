import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  HOST: z.string().min(1).default('0.0.0.0'),
  API_PREFIX: z.string().min(1).default('/api/v1'),
  DATABASE_URL: z.string().url(),
  DIRECT_URL: z.string().url().optional().or(z.literal('')),
  DATABASE_POOL_URL: z.string().url().optional().or(z.literal('')),
  SHADOW_DATABASE_URL: z.string().url().optional().or(z.literal('')),
  CORS_ORIGINS: z.string().default('http://localhost:3000,http://localhost:5173'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_ACCESS_EXPIRES_IN: z.string().min(1).default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().min(1).default('7d'),
  BCRYPT_SALT_ROUNDS: z.coerce.number().int().min(10).max(15).default(12),
  FIREBASE_PROJECT_ID: z.string().min(1).default('interviewiq-cd833'),
  AI_PROVIDER: z.enum(['OPENAI', 'GEMINI', 'MOCK']).default('MOCK'),
  AI_MODEL: z.string().min(1).default('mock-interviewiq'),
  AI_TIMEOUT_MS: z.coerce.number().int().positive().default(30000),
  AI_MAX_RETRIES: z.coerce.number().int().min(0).max(5).default(2),
  AI_FALLBACK_ENABLED: z.coerce.boolean().default(true),
  AI_INPUT_COST_PER_1K_TOKENS_USD: z.coerce.number().min(0).default(0),
  AI_OUTPUT_COST_PER_1K_TOKENS_USD: z.coerce.number().min(0).default(0),
  OPENAI_API_KEY: z.string().optional().or(z.literal('')),
  OPENAI_BASE_URL: z.string().url().default('https://api.openai.com/v1'),
  GEMINI_API_KEY: z.string().optional().or(z.literal('')),
  GEMINI_BASE_URL: z.string().url().default('https://generativelanguage.googleapis.com/v1beta'),
  RESUME_STORAGE_PROVIDER: z.enum(['LOCAL_PRIVATE', 'SUPABASE']).default('LOCAL_PRIVATE'),
  RESUME_MAX_FILE_SIZE_BYTES: z.coerce.number().int().positive().default(5 * 1024 * 1024),
  RESUME_LOCAL_STORAGE_DIR: z.string().min(1).default('private_uploads/resumes'),
  SUPABASE_URL: z.string().url().optional().or(z.literal('')),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional().or(z.literal('')),
  SUPABASE_RESUME_BUCKET: z.string().min(1).default('resumes'),
  PLACEMENT_CONTENT_STORAGE_PROVIDER: z.enum(['LOCAL_PRIVATE', 'SUPABASE']).default('LOCAL_PRIVATE'),
  PLACEMENT_CONTENT_MAX_FILE_SIZE_BYTES: z.coerce.number().int().positive().default(10 * 1024 * 1024),
  PLACEMENT_CONTENT_LOCAL_STORAGE_DIR: z.string().min(1).default('private_uploads/placement-content'),
  SUPABASE_PLACEMENT_CONTENT_BUCKET: z.string().min(1).default('placement-content'),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  const errors = parsedEnv.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`);
  throw new Error(`Invalid environment configuration: ${errors.join('; ')}`);
}

export const env = {
  ...parsedEnv.data,
  DATABASE_RUNTIME_URL: parsedEnv.data.DATABASE_POOL_URL || parsedEnv.data.DATABASE_URL,
  CORS_ORIGINS: parsedEnv.data.CORS_ORIGINS.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
} as const;

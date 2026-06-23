# Database Workflow

This project uses Prisma ORM with PostgreSQL on Supabase.

## Environment

- `DATABASE_URL`: direct PostgreSQL connection URL used by Prisma migrations.
- `DATABASE_POOL_URL`: optional pooled runtime URL for deployed Supabase apps.
- `SHADOW_DATABASE_URL`: optional shadow database URL for migration validation.

For local development, `DATABASE_URL` is enough.

## Development Migration

```bash
npm run db:generate
npm run db:migrate:dev -- --name init
```

## Production Migration

```bash
npm run db:migrate:deploy
```

Production deployments should run migrations before starting the API server.

## Seed Workflow

```bash
npm run db:seed
```

Seed functions should be idempotent and organized by domain. The seed runner is intentionally empty until real MVP seed data is approved.

## Supabase Notes

- Use the direct database URL for migrations.
- Use the pooled URL for runtime connections when deploying serverless or horizontally scaled APIs.
- Keep Supabase Row Level Security disabled for backend-owned tables unless a direct client-side data access strategy is introduced later.

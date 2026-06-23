import 'dotenv/config';
import { defineConfig } from 'prisma/config';

const migrationDatabaseUrl = process.env.DIRECT_URL || process.env.DATABASE_URL;

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  ...(migrationDatabaseUrl
    ? {
        datasource: {
          url: migrationDatabaseUrl,
          shadowDatabaseUrl: process.env.SHADOW_DATABASE_URL || undefined,
        },
      }
    : {}),
});

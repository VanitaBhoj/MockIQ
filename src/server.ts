import { createServer } from 'node:http';
import { createApp } from './app.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { connectDatabase, disconnectDatabase } from './database/prisma.js';

const app = createApp();
const server = createServer(app);

const startServer = async (): Promise<void> => {
  await connectDatabase();

  server.listen(env.PORT, env.HOST, () => {
    logger.info(
      {
        host: env.HOST,
        port: env.PORT,
        apiPrefix: env.API_PREFIX,
      },
      'InterviewIQ API server started',
    );
  });
};

const shutdown = async (signal: NodeJS.Signals): Promise<void> => {
  logger.info({ signal }, 'Shutting down InterviewIQ API server');

  server.close(async () => {
    await disconnectDatabase();
    process.exit(0);
  });
};

process.on('SIGTERM', (signal) => {
  void shutdown(signal);
});

process.on('SIGINT', (signal) => {
  void shutdown(signal);
});

startServer().catch((error: unknown) => {
  logger.fatal({ err: error }, 'Failed to start InterviewIQ API server');
  process.exit(1);
});

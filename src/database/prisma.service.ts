import { PrismaPg } from '@prisma/adapter-pg';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { PrismaClient } from '../generated/prisma/client.js';

export class PrismaService {
  private readonly client: PrismaClient;
  private isConnected = false;

  constructor() {
    const adapter = new PrismaPg({
      connectionString: env.DATABASE_RUNTIME_URL,
    });

    this.client = new PrismaClient({
      adapter,
    });
  }

  get instance(): PrismaClient {
    return this.client;
  }

  async connect(): Promise<void> {
    if (this.isConnected) {
      return;
    }

    await this.client.$connect();
    this.isConnected = true;
    logger.info('Database connection established');
  }

  async disconnect(): Promise<void> {
    if (!this.isConnected) {
      return;
    }

    await this.client.$disconnect();
    this.isConnected = false;
    logger.info('Database connection closed');
  }

  async healthCheck(): Promise<boolean> {
    await this.client.$queryRaw`SELECT 1`;
    return true;
  }
}

const globalForPrisma = globalThis as unknown as {
  prismaService?: PrismaService;
};

export const prismaService = globalForPrisma.prismaService ?? new PrismaService();

if (env.NODE_ENV !== 'production') {
  globalForPrisma.prismaService = prismaService;
}

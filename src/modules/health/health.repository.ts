import { prismaService } from '../../database/prisma.service.js';

export class HealthRepository {
  async checkDatabase(): Promise<boolean> {
    return prismaService.healthCheck();
  }
}

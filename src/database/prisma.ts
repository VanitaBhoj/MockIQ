import { prismaService } from './prisma.service.js';

export const connectDatabase = async (): Promise<void> => {
  await prismaService.connect();
};

export const disconnectDatabase = async (): Promise<void> => {
  await prismaService.disconnect();
};

export const prisma = prismaService.instance;

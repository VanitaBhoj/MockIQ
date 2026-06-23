import { prisma } from './prisma.js';
import type { Prisma } from '../generated/prisma/client.js';

export type TransactionClient = Prisma.TransactionClient;

export type TransactionOptions = {
  maxWait?: number;
  timeout?: number;
  isolationLevel?: Prisma.TransactionIsolationLevel;
};

export const runInTransaction = async <TResult>(
  handler: (tx: TransactionClient) => Promise<TResult>,
  options?: TransactionOptions,
): Promise<TResult> => {
  return prisma.$transaction(handler, options);
};

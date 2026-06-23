import { prisma } from '../../database/prisma.js';
import type { AuditAction, Prisma } from '../../generated/prisma/client.js';

export class AuditRepository {
  async create(data: {
    actorId?: string;
    action: AuditAction;
    entityType: string;
    entityId?: string;
    description?: string;
    metadata?: Prisma.InputJsonValue;
    ipAddress: string | undefined;
    userAgent: string | undefined;
  }) {
    return prisma.auditLog.create({
      data: {
        action: data.action,
        entityType: data.entityType,
        ...(data.actorId ? { actorId: data.actorId } : {}),
        ...(data.entityId ? { entityId: data.entityId } : {}),
        ...(data.description ? { description: data.description } : {}),
        ...(data.metadata ? { metadata: data.metadata } : {}),
        ...(data.ipAddress ? { ipAddress: data.ipAddress } : {}),
        ...(data.userAgent ? { userAgent: data.userAgent } : {}),
      },
    });
  }
}

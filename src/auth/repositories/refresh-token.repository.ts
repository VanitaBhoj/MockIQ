import { prisma } from '../../database/prisma.js';

export class RefreshTokenRepository {
  async create(data: {
    userId: string;
    tokenId: string;
    tokenHash: string;
    expiresAt: Date;
    createdByIp: string | undefined;
    userAgent: string | undefined;
  }) {
    return prisma.refreshToken.create({
      data: {
        userId: data.userId,
        tokenId: data.tokenId,
        tokenHash: data.tokenHash,
        expiresAt: data.expiresAt,
        ...(data.createdByIp ? { createdByIp: data.createdByIp } : {}),
        ...(data.userAgent ? { userAgent: data.userAgent } : {}),
      },
    });
  }

  async findByTokenId(tokenId: string) {
    return prisma.refreshToken.findUnique({
      where: { tokenId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            role: true,
            status: true,
            deletedAt: true,
          },
        },
      },
    });
  }

  async revoke(tokenId: string, data: { revokedByIp: string | undefined; replacedByTokenId?: string }) {
    return prisma.refreshToken.update({
      where: { tokenId },
      data: {
        revokedAt: new Date(),
        ...(data.revokedByIp ? { revokedByIp: data.revokedByIp } : {}),
        ...(data.replacedByTokenId ? { replacedByTokenId: data.replacedByTokenId } : {}),
      },
    });
  }

  async revokeAllForUser(userId: string, revokedByIp?: string) {
    return prisma.refreshToken.updateMany({
      where: {
        userId,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
        ...(revokedByIp ? { revokedByIp } : {}),
      },
    });
  }
}

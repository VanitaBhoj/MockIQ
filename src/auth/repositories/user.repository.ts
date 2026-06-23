import { prisma } from '../../database/prisma.js';
import type { Prisma, UserRole } from '../../generated/prisma/client.js';

const userSelect = {
  id: true,
  email: true,
  fullName: true,
  role: true,
  status: true,
  passwordHash: true,
  deletedAt: true,
} satisfies Prisma.UserSelect;

export class UserRepository {
  async createUser(data: {
    email: string;
    passwordHash: string;
    fullName: string;
    role: UserRole;
  }) {
    return prisma.user.create({
      data: {
        email: data.email,
        passwordHash: data.passwordHash,
        fullName: data.fullName,
        role: data.role,
        ...(data.role === 'CANDIDATE' || data.role === 'CONTENT_ADMIN'
          ? {
              candidateProfile: {
                create: {
                  profileCompletion: 0,
                },
              },
            }
          : {}),
      },
      select: userSelect,
    });
  }

  async findByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
      select: userSelect,
    });
  }

  async findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      select: userSelect,
    });
  }

  async updateLastLogin(userId: string) {
    return prisma.user.update({
      where: { id: userId },
      data: { lastLoginAt: new Date() },
      select: userSelect,
    });
  }
}

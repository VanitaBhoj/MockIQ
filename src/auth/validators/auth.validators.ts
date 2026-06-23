import { z } from 'zod';
import { UserRole } from '../../generated/prisma/client.js';

const registrationRoleSchema = z
  .enum(['USER', 'ADMIN'])
  .default('USER')
  .transform((role) => (role === 'ADMIN' ? UserRole.CONTENT_ADMIN : UserRole.CANDIDATE));

export const registerSchema = z.object({
  email: z.email().trim().toLowerCase(),
  password: z
    .string()
    .min(8)
    .max(128)
    .regex(/[A-Z]/, 'Password must include at least one uppercase letter')
    .regex(/[a-z]/, 'Password must include at least one lowercase letter')
    .regex(/[0-9]/, 'Password must include at least one number'),
  fullName: z.string().trim().min(2).max(150),
  role: registrationRoleSchema,
});

export const loginSchema = z.object({
  email: z.email().trim().toLowerCase(),
  password: z.string().min(1).max(128),
});

export const googleLoginSchema = z.object({
  idToken: z.string().min(1),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1),
});

export const logoutSchema = z.object({
  refreshToken: z.string().min(1),
});

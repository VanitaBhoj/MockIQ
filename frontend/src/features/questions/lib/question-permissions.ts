import type { UserRole } from '@/types/auth';

export const canReadQuestions = (role: UserRole | undefined): boolean =>
  role === 'CONTENT_ADMIN' || role === 'COACH' || role === 'PLACEMENT_OFFICER';

export const canManageQuestions = (role: UserRole | undefined): boolean => role === 'CONTENT_ADMIN';

import type { Route } from 'next';
import type { UserRole } from '@/types/auth';

export const getDefaultRouteForRole = (role: UserRole): Route => {
  if (role === 'CONTENT_ADMIN' || role === 'PLACEMENT_OFFICER') {
    return '/admin';
  }

  return '/dashboard';
};

export const isSafeInternalRedirect = (value: string | null): value is Route =>
  Boolean(value && value.startsWith('/') && !value.startsWith('//') && !value.includes('://'));

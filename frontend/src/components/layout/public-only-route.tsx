'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { LoadingState } from '@/components/common/loading-state';
import { getDefaultRouteForRole } from '@/lib/auth-routing';
import { useAuth } from '@/providers/auth-provider';

export function PublicOnlyRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && isAuthenticated && user) {
      router.replace(getDefaultRouteForRole(user.role));
    }
  }, [isAuthenticated, isLoading, router, user]);

  if (isLoading || isAuthenticated) {
    return <LoadingState label="Checking session" className="min-h-screen" />;
  }

  return children;
}

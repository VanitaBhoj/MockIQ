'use client';

import { LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLogoutAction } from '@/hooks/use-auth-actions';

export function LogoutButton() {
  const logout = useLogoutAction();

  return (
    <Button variant="ghost" size="sm" onClick={() => logout.mutate()} disabled={logout.isPending}>
      <LogOut className="h-4 w-4" />
      {logout.isPending ? 'Signing out' : 'Sign out'}
    </Button>
  );
}

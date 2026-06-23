'use client';

import { useState } from 'react';
import { AppHeader } from '@/components/layout/app-header';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { cn } from '@/lib/utils';

export function AppShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <AppHeader onMenuClick={() => setSidebarOpen((value) => !value)} />
      <div>
        <AppSidebar className="fixed inset-y-0 left-0 z-40 hidden pt-16 lg:flex" />
        <div
          className={cn(
            'fixed inset-0 z-40 bg-background/80 backdrop-blur-sm lg:hidden',
            sidebarOpen ? 'block' : 'hidden',
          )}
          onClick={() => setSidebarOpen(false)}
        />
        <AppSidebar
          onNavigate={() => setSidebarOpen(false)}
          className={cn(
            'fixed inset-y-0 left-0 z-50 pt-16 transition-transform duration-200 lg:hidden',
            sidebarOpen ? 'translate-x-0' : '-translate-x-full',
          )}
        />
        <main className="min-w-0 px-4 py-6 sm:px-6 sm:py-8 lg:pl-[17.5rem] lg:pr-8"><div className="mx-auto w-full max-w-[1280px]">{children}</div></main>
      </div>
    </div>
  );
}

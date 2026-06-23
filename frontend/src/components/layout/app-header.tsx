'use client';

import Link from 'next/link';
import { Menu } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { LogoutButton } from '@/components/layout/logout-button';

export function AppHeader({ onMenuClick }: { onMenuClick?: () => void }) {
  const pathname = usePathname();
  const section = pathname.split('/').filter(Boolean)[0] ?? 'dashboard';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:pl-[17.5rem] lg:pr-8">
        <Button className="lg:hidden" variant="ghost" size="icon" onClick={onMenuClick} aria-label="Open navigation">
          <Menu className="h-5 w-5" />
        </Button>
        <Link href="/dashboard" className="text-sm font-semibold capitalize text-slate-700">
          {section.replace('-', ' ')}
        </Link>
        <div className="ml-auto"><LogoutButton /></div>
      </div>
    </header>
  );
}

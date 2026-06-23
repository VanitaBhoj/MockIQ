'use client';

import Link from 'next/link';
import type { Route } from 'next';
import { BrainCircuit, Plus } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { appNavigation } from '@/constants/navigation';
import { cn } from '@/lib/utils';
import { useAuth } from '@/providers/auth-provider';

export function AppSidebar({ className, onNavigate }: { className?: string; onNavigate?: () => void }) {
  const pathname = usePathname();
  const { user } = useAuth();
  const navigation = appNavigation.filter((item) => !item.roles || (user && item.roles.includes(user.role)));

  return (
    <aside className={cn('flex h-full w-64 flex-col border-r border-slate-200 bg-white', className)}>
      <div className="border-b border-slate-100 px-4 py-4">
        <Link href="/dashboard" onClick={onNavigate} className="flex items-center gap-2.5 px-2 text-base font-bold tracking-tight">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-600 text-white"><BrainCircuit className="h-4 w-4" /></span>
          InterviewIQ
        </Link>
      </div>
      {user?.role === 'CANDIDATE' ? <div className="px-3 pt-4"><Link href="/interview/adaptive" onClick={onNavigate} className="flex h-10 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"><Plus className="h-4 w-4" />New interview</Link></div> : null}
      <p className="px-5 pb-2 pt-6 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">Workspace</p>
      <nav className="grid gap-1 px-3">
        {navigation.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href as Route}
              onClick={onNavigate}
              className={cn(
                'flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950',
                isActive && 'bg-indigo-50 font-semibold text-indigo-700',
              )}
            >
              <item.icon className="h-4 w-4" />
              <span>{item.title}</span>
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto border-t border-slate-100 p-4"><div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">{user?.fullName?.charAt(0).toUpperCase() ?? 'U'}</span><div className="min-w-0"><p className="truncate text-sm font-semibold text-slate-800">{user?.fullName ?? 'User'}</p><p className="truncate text-xs capitalize text-slate-500">{user?.role.toLowerCase().replace('_', ' ')}</p></div></div></div>
    </aside>
  );
}

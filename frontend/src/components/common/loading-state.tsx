import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export function LoadingState({ label = 'Loading', className }: { label?: string; className?: string }) {
  return (
    <div className={cn('flex min-h-40 items-center justify-center gap-3 text-sm font-medium text-muted-foreground', className)} role="status">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-50 text-indigo-600"><Loader2 className="h-4 w-4 animate-spin" /></span>
      <span>{label}</span>
    </div>
  );
}

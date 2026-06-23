import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function ErrorState({
  title = 'Something went wrong',
  message,
  actionLabel,
  onAction,
  className,
}: {
  title?: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}) {
  return (
    <div className={cn('rounded-2xl border border-red-200 bg-red-50/60 p-5 text-card-foreground shadow-soft', className)} role="alert">
      <div className="flex gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 text-destructive" />
        <div className="min-w-0">
          <h2 className="text-sm font-semibold">{title}</h2>
          {message ? <p className="mt-1 text-sm text-muted-foreground">{message}</p> : null}
          {actionLabel && onAction ? (
            <Button className="mt-4" variant="outline" size="sm" onClick={onAction}>
              {actionLabel}
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

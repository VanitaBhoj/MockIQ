import { AlertTriangle, Clock } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

const formatTime = (seconds: number | null) => {
  if (seconds === null) {
    return '--:--';
  }

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remaining = seconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${remaining.toString().padStart(2, '0')}`;
  }

  return `${minutes}:${remaining.toString().padStart(2, '0')}`;
};

export function SessionTimer({
  remainingSeconds,
  lowTime,
  started,
}: {
  remainingSeconds: number | null;
  lowTime: boolean;
  started: boolean;
}) {
  return (
    <Card className={cn('shadow-none', lowTime ? 'border-destructive/40 bg-destructive/5' : '')}>
      <CardContent className="flex items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-2 text-sm font-medium">
          {lowTime ? <AlertTriangle className="h-4 w-4 text-destructive" /> : <Clock className="h-4 w-4 text-primary" />}
          Session timer
        </div>
        <div className={cn('tabular-nums text-xl font-semibold', lowTime ? 'text-destructive' : '')}>
          {started ? formatTime(remainingSeconds) : 'Not started'}
        </div>
      </CardContent>
    </Card>
  );
}

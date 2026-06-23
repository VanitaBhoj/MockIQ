import type { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export function MetricCard({
  title,
  value,
  icon: Icon,
  helper,
}: {
  title: string;
  value: string | number;
  icon: LucideIcon;
  helper?: string;
}) {
  return (
    <Card className="h-full min-h-32 transition duration-200 hover:-translate-y-0.5 hover:shadow-lift">
      <CardContent className="flex h-full items-start justify-between gap-4 p-5 sm:p-6">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight tabular-nums">{value}</p>
          {helper ? <p className="mt-2 text-xs text-muted-foreground">{helper}</p> : null}
        </div>
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-indigo-50">
          <Icon className="h-5 w-5 text-primary" />
        </div>
      </CardContent>
    </Card>
  );
}

import { CalendarDays, CheckCircle2, PlayCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { PracticeTask, PracticeTaskStatus } from '@/features/practice-plan/types/practice-plan.types';

const formatEnum = (value: string) =>
  value
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');

const priorityClass = {
  HIGH: 'border-destructive/30 bg-destructive/5 text-destructive',
  MEDIUM: 'border-amber-200 bg-amber-50 text-amber-700',
  LOW: 'border-muted bg-muted/40 text-muted-foreground',
} satisfies Record<PracticeTask['priority'], string>;

export function PracticeTaskCard({
  task,
  isUpdating,
  onUpdateStatus,
}: {
  task: PracticeTask;
  isUpdating: boolean;
  onUpdateStatus: (taskId: string, status: Exclude<PracticeTaskStatus, 'SKIPPED'>) => void;
}) {
  const completed = task.status === 'COMPLETED';
  const dueDate = task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date';

  return (
    <Card className="shadow-none transition duration-200 hover:border-slate-300 hover:shadow-soft">
      <CardContent className="grid gap-4 p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-semibold">{task.title}</h3>
              <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${priorityClass[task.priority]}`}>
                {formatEnum(task.priority)}
              </span>
              <span className="rounded-full border px-2.5 py-1 text-xs font-medium text-muted-foreground">{formatEnum(task.status)}</span>
            </div>
            {task.description ? <p className="mt-2 text-sm leading-6 text-muted-foreground">{task.description}</p> : null}
          </div>
          <div className="flex shrink-0 gap-2">
            {task.status === 'PENDING' ? (
              <Button variant="outline" size="sm" disabled={isUpdating} onClick={() => onUpdateStatus(task.id, 'IN_PROGRESS')}>
                <PlayCircle className="h-4 w-4" />
                Start
              </Button>
            ) : null}
            {!completed ? (
              <Button size="sm" disabled={isUpdating} onClick={() => onUpdateStatus(task.id, 'COMPLETED')}>
                <CheckCircle2 className="h-4 w-4" />
                Complete
              </Button>
            ) : null}
          </div>
        </div>
        <div className="flex flex-wrap gap-3 border-t pt-3 text-sm text-muted-foreground">
          <span>{task.category}</span>
          <span className="flex items-center gap-1">
            <CalendarDays className="h-4 w-4" />
            {dueDate}
          </span>
          {task.completedAt ? <span>Completed {new Date(task.completedAt).toLocaleDateString()}</span> : null}
        </div>
      </CardContent>
    </Card>
  );
}

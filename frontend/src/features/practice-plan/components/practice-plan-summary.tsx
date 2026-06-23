import { CheckCircle2, ClipboardList, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { PracticePlanProgress } from '@/features/practice-plan/types/practice-plan.types';

export function PracticePlanSummary({ progress }: { progress: PracticePlanProgress }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Progress summary</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 md:grid-cols-4">
          <div>
            <p className="text-sm text-muted-foreground">Overall progress</p>
            <p className="mt-1 text-3xl font-semibold tabular-nums">{progress.progressPercentage}%</p>
          </div>
          <div className="flex items-center gap-3 rounded-md border p-3">
            <ClipboardList className="h-5 w-5 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">Pending</p>
              <p className="font-semibold">{progress.pendingTasks}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-md border p-3">
            <Loader2 className="h-5 w-5 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">In progress</p>
              <p className="font-semibold">{progress.inProgressTasks}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-md border p-3">
            <CheckCircle2 className="h-5 w-5 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">Completed</p>
              <p className="font-semibold">{progress.completedTasks}</p>
            </div>
          </div>
        </div>
        <Progress className="mt-5" value={progress.progressPercentage} />
        <p className="mt-3 text-sm text-muted-foreground">{progress.totalTasks} total tasks from backend.</p>
      </CardContent>
    </Card>
  );
}

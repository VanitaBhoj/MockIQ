import Link from 'next/link';
import { ListChecks } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { PracticeProgress } from '@/features/dashboard/types/dashboard.types';

export function PracticeProgressCard({ data }: { data: PracticeProgress | undefined }) {
  const total = (data?.pendingTasks ?? 0) + (data?.completedTasks ?? 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Practice progress</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
        {total === 0 ? (
          <div className="rounded-md border bg-muted/40 p-4">
            <div className="flex items-center gap-2 text-sm font-medium">
              <ListChecks className="h-4 w-4 text-primary" />
              No practice tasks yet
            </div>
            <p className="mt-2 text-sm text-muted-foreground">Tasks appear after evaluation or practice-plan generation.</p>
          </div>
        ) : (
          <>
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-2xl font-semibold">{data?.completionRate ?? 0}%</p>
                <p className="text-sm text-muted-foreground">Completion rate</p>
              </div>
              <p className="text-sm text-muted-foreground">
                {data?.completedTasks ?? 0} completed / {total} total
              </p>
            </div>
            <Progress value={data?.completionRate ?? 0} />
          </>
        )}
        <Button variant="outline" size="sm" asChild>
          <Link href="/practice-plan">Open practice plan</Link>
        </Button>
      </CardContent>
    </Card>
  );
}

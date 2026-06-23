import { ClipboardCheck, FileText, ListChecks, MessagesSquare } from 'lucide-react';
import { EmptyState } from '@/components/common/empty-state';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDateTime } from '@/features/dashboard/lib/dashboard-format';
import type { CandidateDashboardActivity } from '@/features/dashboard/types/dashboard.types';

const iconByType = {
  INTERVIEW_SESSION: MessagesSquare,
  EVALUATION: ClipboardCheck,
  FEEDBACK_REPORT: FileText,
  PRACTICE_TASK: ListChecks,
} satisfies Record<CandidateDashboardActivity['type'], typeof MessagesSquare>;

export function RecentActivityList({ activities }: { activities: CandidateDashboardActivity[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent activity</CardTitle>
      </CardHeader>
      <CardContent>
        {activities.length === 0 ? (
          <EmptyState icon={MessagesSquare} title="No recent activity" description="Activity appears as you complete interviews and practice tasks." />
        ) : (
          <div className="grid gap-4">
            {activities.map((activity) => {
              const Icon = iconByType[activity.type];

              return (
                <div key={`${activity.type}-${activity.entityId}`} className="flex gap-3 rounded-md border p-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-secondary text-secondary-foreground">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-sm font-medium">{activity.title}</p>
                      <p className="text-xs text-muted-foreground">{formatDateTime(activity.occurredAt)}</p>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{activity.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

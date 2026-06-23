import { Activity } from 'lucide-react';
import { EmptyState } from '@/components/common/empty-state';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { OperationalActivity } from '@/features/operational-dashboard/types/operational-dashboard.types';

const formatType = (value: string) =>
  value
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');

export function ActivityList({ activities }: { activities: OperationalActivity[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent activity</CardTitle>
      </CardHeader>
      <CardContent>
        {activities.length === 0 ? (
          <EmptyState icon={Activity} title="No recent activity" description="Activity appears after candidates are evaluated or reviewed." />
        ) : (
          <div className="grid gap-3">
            {activities.map((activity) => (
              <article key={`${activity.type}-${activity.entityId}-${activity.occurredAt}`} className="rounded-md border p-3">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="font-medium">{activity.title}</p>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">{activity.description}</p>
                  </div>
                  <span className="shrink-0 rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">
                    {formatType(activity.type)}
                  </span>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">{new Date(activity.occurredAt).toLocaleString()}</p>
              </article>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

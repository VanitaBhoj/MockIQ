'use client';

import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Activity } from 'lucide-react';
import { EmptyState } from '@/components/common/empty-state';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { AdminDashboard } from '@/features/operational-dashboard/types/operational-dashboard.types';

const toChartData = (activity: AdminDashboard['platformActivity']) => [
  { label: 'Completed sessions', count: activity.completedSessions },
  { label: 'Active sessions', count: activity.activeSessions },
  { label: 'Submitted responses', count: activity.submittedResponses },
  { label: 'Feedback reports', count: activity.feedbackReports },
  { label: 'Practice tasks', count: activity.practiceTasks },
];

export function PlatformActivityChart({ activity }: { activity: AdminDashboard['platformActivity'] }) {
  const data = toChartData(activity);
  const hasData = data.some((item) => item.count > 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Platform activity metrics</CardTitle>
      </CardHeader>
      <CardContent>
        {!hasData ? (
          <EmptyState icon={Activity} title="No activity metrics yet" description="Activity metrics appear as the platform is used." />
        ) : (
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ left: -20, right: 12, top: 8, bottom: 8 }}>
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

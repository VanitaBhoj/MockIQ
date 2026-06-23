'use client';

import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CalendarClock } from 'lucide-react';
import { EmptyState } from '@/components/common/empty-state';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { InterviewTrend } from '@/features/dashboard/types/dashboard.types';

type InterviewChartPoint = {
  label: string;
  completed: number;
  active: number;
};

export function InterviewActivityChart({ data }: { data: InterviewTrend | undefined }) {
  const points: InterviewChartPoint[] =
    data?.labels.map((label, index) => ({
      label,
      completed: data.completedValues[index] ?? 0,
      active: data.activeValues[index] ?? 0,
    })) ?? [];
  const hasData = points.some((point) => point.completed > 0 || point.active > 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Interview activity</CardTitle>
      </CardHeader>
      <CardContent>
        {!hasData ? (
          <EmptyState icon={CalendarClock} title="No interview activity yet" description="Activity appears after sessions are started or completed." />
        ) : (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={points} margin={{ left: -20, right: 12, top: 8, bottom: 8 }}>
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="completed" name="Completed" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="active" name="Active" fill="hsl(var(--accent-foreground))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

'use client';

import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { BarChart3 } from 'lucide-react';
import { EmptyState } from '@/components/common/empty-state';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Evaluation } from '@/features/feedback-report/types/feedback-report.types';

const buildBreakdown = (evaluation: Evaluation) => {
  const totals = new Map<string, { score: number; maxScore: number }>();

  for (const question of evaluation.questionScores) {
    for (const component of question.components) {
      const current = totals.get(component.name) ?? { score: 0, maxScore: 0 };
      totals.set(component.name, {
        score: current.score + component.score,
        maxScore: current.maxScore + component.maxScore,
      });
    }
  }

  return Array.from(totals.entries()).map(([name, value]) => ({
    name,
    value: value.maxScore > 0 ? Math.round((value.score / value.maxScore) * 100) : 0,
  }));
};

export function ScoreBreakdownChart({ evaluation }: { evaluation: Evaluation }) {
  const data = buildBreakdown(evaluation);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Score breakdown</CardTitle>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <EmptyState icon={BarChart3} title="No score components" description="Component scores were not returned for this evaluation." />
        ) : (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ left: -20, right: 12, top: 8, bottom: 8 }}>
                <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => [`${value}%`, 'Score']} />
                <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

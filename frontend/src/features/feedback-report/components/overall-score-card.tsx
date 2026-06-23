import { Award } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { Evaluation } from '@/features/feedback-report/types/feedback-report.types';

const toNumber = (value: string | null) => Number(value ?? 0);

export function OverallScoreCard({ evaluation }: { evaluation: Evaluation }) {
  const percentage = toNumber(evaluation.percentage);

  return (
    <Card className="overflow-hidden border-indigo-100 bg-indigo-50/50 shadow-none">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle>Overall score</CardTitle>
            <CardDescription>Status: {evaluation.status.replaceAll('_', ' ').toLowerCase()}</CardDescription>
          </div>
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-primary shadow-sm"><Award className="h-5 w-5" /></span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-5xl font-bold tracking-tight tabular-nums text-slate-950">{percentage.toFixed(1)}%</div>
        <p className="mt-2 text-sm text-muted-foreground">
          {evaluation.totalScore ?? '0'} of {evaluation.maxScore ?? '0'} points
        </p>
        <Progress className="mt-4" value={percentage} />
        {evaluation.evaluatedAt ? (
          <p className="mt-3 text-xs text-muted-foreground">Evaluated {new Date(evaluation.evaluatedAt).toLocaleString()}</p>
        ) : null}
      </CardContent>
    </Card>
  );
}

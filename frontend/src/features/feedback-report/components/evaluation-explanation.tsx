import { FileText } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Evaluation, FeedbackReport } from '@/features/feedback-report/types/feedback-report.types';

export function EvaluationExplanation({
  evaluation,
  report,
}: {
  evaluation: Evaluation;
  report: FeedbackReport | null;
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" />
          <CardTitle>Evaluation explanation</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="grid gap-4 text-sm leading-6 text-muted-foreground">
        {report?.summary ? <p className="text-foreground">{report.summary}</p> : null}
        <p>
          This report uses the completed evaluation returned by the backend. Scores and feedback are preparation guidance only and
          are not hiring eligibility decisions.
        </p>
        <p>
          Evaluation status is <span className="font-medium text-foreground">{evaluation.status.replaceAll('_', ' ')}</span>.
        </p>
      </CardContent>
    </Card>
  );
}

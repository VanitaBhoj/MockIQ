import { BrainCircuit, Info } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { CommunicationFeedback } from '@/features/feedback-report/types/feedback-report.types';

export function CommunicationFeedbackPanel({
  feedback,
  canGenerate,
}: {
  feedback: CommunicationFeedback | null;
  canGenerate: boolean;
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <BrainCircuit className="h-5 w-5 text-primary" />
          <CardTitle>Communication feedback</CardTitle>
        </div>
        <CardDescription>AI communication feedback is preparation guidance only, not a hiring decision.</CardDescription>
      </CardHeader>
      <CardContent>
        {feedback ? (
          <div className="grid gap-4">
            <div>
              <div className="flex justify-between gap-3 text-sm font-medium">
                <span>Overall communication</span>
                <span>{feedback.overallCommunicationScore}%</span>
              </div>
              <Progress className="mt-2" value={feedback.overallCommunicationScore} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                ['Clarity', feedback.clarityScore],
                ['Structure', feedback.structureScore],
                ['Confidence', feedback.confidenceScore],
                ['Conciseness', feedback.concisenessScore],
              ].map(([label, value]) => (
                <div key={label} className="rounded-md border p-3">
                  <p className="text-sm text-muted-foreground">{label}</p>
                  <p className="mt-1 text-xl font-semibold">{value}%</p>
                </div>
              ))}
            </div>
            <p className="text-sm leading-6 text-muted-foreground">{feedback.explanation}</p>
          </div>
        ) : (
          <div className="flex gap-3 rounded-md border bg-muted/20 p-4">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <div className="text-sm leading-6 text-muted-foreground">
              {canGenerate
                ? 'Communication feedback can be requested when full question text and candidate answer are available.'
                : 'This report payload does not include the full candidate answer and question text required by the AI communication endpoint, so the UI will not fabricate communication scores.'}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

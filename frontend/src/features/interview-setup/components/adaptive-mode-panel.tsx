import { BrainCircuit, FileQuestion, Sparkles } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { questionTypeOptions } from '@/features/questions/constants/question-options';
import type { AdaptiveQuestionResponse } from '@/features/interview-setup/types/interview-setup.types';

export function AdaptiveModePanel({
  enabled,
  isGenerating,
  result,
  questionTypeField,
  questionCountField,
}: {
  enabled: boolean;
  isGenerating: boolean;
  result: AdaptiveQuestionResponse | null;
  questionTypeField: React.SelectHTMLAttributes<HTMLSelectElement>;
  questionCountField: React.InputHTMLAttributes<HTMLInputElement>;
}) {
  return (
    <Card className="shadow-none">
      <CardHeader>
        <div className="flex items-center gap-2">
          {enabled ? <Sparkles className="h-5 w-5 text-primary" /> : <FileQuestion className="h-5 w-5 text-primary" />}
          <CardTitle className="text-base">{enabled ? 'Adaptive AI mode' : 'Question-bank mode'}</CardTitle>
        </div>
        <CardDescription>
          {enabled
            ? 'Generate a focused question set before creating the session. If AI is unavailable, the selected template is used.'
            : 'Create the session directly from the selected published template.'}
        </CardDescription>
      </CardHeader>
      {enabled ? (
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="questionType">Question type</Label>
            <select
              id="questionType"
              className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              {...questionTypeField}
            >
              {questionTypeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="questionCount">AI question count</Label>
            <input
              id="questionCount"
              type="number"
              min={1}
              max={10}
              className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              {...questionCountField}
            />
          </div>
          {isGenerating ? (
            <p className="rounded-md border bg-muted/40 px-3 py-2 text-sm text-muted-foreground">Generating adaptive questions...</p>
          ) : null}
          {result ? (
            <div className="rounded-md border bg-muted/30 p-3">
              <div className="flex items-center gap-2 text-sm font-medium">
                <BrainCircuit className="h-4 w-4 text-primary" />
                {result.source === 'AI' ? 'AI question preview ready' : 'Resume-based fallback ready'}
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {result.questions.length} questions prepared. Session creation still uses the selected template.
              </p>
            </div>
          ) : null}
        </CardContent>
      ) : null}
    </Card>
  );
}

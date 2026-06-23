import { CheckCircle2, MessageSquareText, Sparkles, Target, Volume2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { LiveInterviewQuestion } from '@/features/live-interview/types/live-interview.types';

const metrics = [
  { key: 'confidenceScore', label: 'Confidence', icon: Sparkles },
  { key: 'communicationScore', label: 'Communication', icon: MessageSquareText },
  { key: 'correctnessScore', label: 'Correctness', icon: Target },
  { key: 'finalScore', label: 'Question score', icon: CheckCircle2 },
] as const;

export function QuestionFeedback({ question }: { question: LiveInterviewQuestion }) {
  return (
    <Card className="border-emerald-200 bg-emerald-50/40 shadow-none">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base text-emerald-950">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" /> Question feedback
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-5">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {metrics.map(({ key, label, icon: Icon }) => (
            <div key={key} className="rounded-xl border bg-white p-3">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500"><Icon className="h-4 w-4" />{label}</div>
              <p className="mt-2 text-2xl font-bold text-slate-900">{question[key] ?? 0}<span className="text-sm font-medium text-slate-400">/100</span></p>
            </div>
          ))}
        </div>
        <div className="rounded-xl border bg-white p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-slate-800"><Volume2 className="h-4 w-4 text-emerald-600" />AI feedback</p>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{question.feedback}</p>
        </div>
      </CardContent>
    </Card>
  );
}

import { CheckCircle2, Circle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import type { SessionRuntimeState } from '@/features/interview-arena/types/interview-arena.types';

export function ProgressTracker({ session }: { session: SessionRuntimeState }) {
  const total = Math.max(session.totalQuestions, 0);
  const answered = Math.min(session.answeredQuestions, total);

  return (
    <div className="rounded-lg border bg-card p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium">Progress</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {answered} of {total} submitted
          </p>
        </div>
        <div className="text-2xl font-semibold tabular-nums">{session.progressPercentage}%</div>
      </div>
      <Progress className="mt-4" value={session.progressPercentage} />
      <div className="mt-4 grid grid-cols-8 gap-2 sm:grid-cols-12">
        {Array.from({ length: total }).map((_, index) => {
          const questionNumber = index + 1;
          const complete = questionNumber <= answered;
          const current = questionNumber === session.currentQuestionOrder;

          return (
            <div
              key={questionNumber}
              className={`flex h-8 items-center justify-center rounded-md border text-xs font-medium ${
                current ? 'border-primary bg-primary/10 text-primary' : complete ? 'bg-muted text-muted-foreground' : 'text-muted-foreground'
              }`}
              aria-label={`Question ${questionNumber}`}
            >
              {complete ? <CheckCircle2 className="h-4 w-4" /> : current ? questionNumber : <Circle className="h-3 w-3" />}
            </div>
          );
        })}
      </div>
    </div>
  );
}

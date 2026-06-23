import { FileText } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatQuestionEnum } from '@/features/questions/constants/question-options';
import type { RuntimeQuestion, SessionRuntimeState } from '@/features/interview-arena/types/interview-arena.types';

export function QuestionPanel({
  question,
  session,
}: {
  question: RuntimeQuestion;
  session: SessionRuntimeState;
}) {
  return (
    <Card className="h-full overflow-hidden border-slate-800 bg-slate-950 text-white shadow-lift">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <CardDescription className="text-slate-400">
              Question {question.order} of {session.totalQuestions}
            </CardDescription>
            <CardTitle className="mt-1 text-xl">{question.title}</CardTitle>
          </div>
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-500/15"><FileText className="h-5 w-5 shrink-0 text-indigo-300" /></span>
        </div>
      </CardHeader>
      <CardContent className="grid gap-5">
        <div className="flex flex-wrap gap-2 text-xs text-slate-300">
          <span className="rounded-full bg-white/10 px-2.5 py-1">{formatQuestionEnum(question.category)}</span>
          <span className="rounded-full bg-white/10 px-2.5 py-1">{formatQuestionEnum(question.difficulty)}</span>
          <span className="rounded-full bg-white/10 px-2.5 py-1">{formatQuestionEnum(question.questionType)}</span>
          {question.subCategory ? <span className="rounded-full bg-white/10 px-2.5 py-1">{question.subCategory}</span> : null}
        </div>

        <div className="whitespace-pre-wrap rounded-xl border border-white/10 bg-white/5 p-5 text-base leading-8 text-slate-100">{question.questionText}</div>

        {question.tags.length ? (
          <div>
            <p className="text-sm font-medium text-slate-300">Topics</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {question.tags.map((tag) => (
                <span key={tag} className="rounded-full border border-white/15 px-2.5 py-1 text-xs text-slate-400">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

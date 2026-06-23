import { MessageSquareText } from 'lucide-react';
import { EmptyState } from '@/components/common/empty-state';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { Evaluation, FeedbackReport } from '@/features/feedback-report/types/feedback-report.types';

export function QuestionFeedbackList({
  evaluation,
  report,
}: {
  evaluation: Evaluation;
  report: FeedbackReport | null;
}) {
  const reportFeedbackByQuestion = new Map(report?.questionFeedback.map((item) => [item.questionId, item]) ?? []);
  const questions = evaluation.questionScores;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Question-wise feedback</CardTitle>
      </CardHeader>
      <CardContent>
        {questions.length === 0 ? (
          <EmptyState icon={MessageSquareText} title="No question scores" description="Question-level evaluation was not returned." />
        ) : (
          <div className="grid gap-4">
            {questions.map((question) => {
              const feedback = reportFeedbackByQuestion.get(question.questionId);

              return (
                <article key={question.questionId} className="rounded-lg border p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-sm text-muted-foreground">Question {question.order}</p>
                      <h3 className="mt-1 font-semibold">{question.questionTitle}</h3>
                    </div>
                    <div className="text-right text-sm font-medium tabular-nums">
                      {question.score}/{question.maxScore}
                    </div>
                  </div>
                  <Progress className="mt-4" value={question.percentage} />
                  {feedback ? <p className="mt-3 text-sm leading-6 text-muted-foreground">{feedback.feedback}</p> : null}
                  {question.components.length ? (
                    <div className="mt-4 grid gap-2 md:grid-cols-2">
                      {question.components.map((component) => (
                        <div key={`${question.questionId}-${component.name}`} className="rounded-md bg-muted/30 p-3 text-sm">
                          <div className="flex justify-between gap-3 font-medium">
                            <span>{component.name}</span>
                            <span className="tabular-nums">
                              {component.score}/{component.maxScore}
                            </span>
                          </div>
                          <p className="mt-1 text-muted-foreground">{component.reason}</p>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

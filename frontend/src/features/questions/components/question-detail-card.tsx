import { BadgeInfo } from 'lucide-react';
import { EmptyState } from '@/components/common/empty-state';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatQuestionEnum } from '@/features/questions/constants/question-options';
import type { Question } from '@/features/questions/types/question.types';

export function QuestionDetailCard({ question }: { question: Question | null }) {
  if (!question) {
    return (
      <EmptyState
        icon={BadgeInfo}
        title="Select a question"
        description="Open details from the question list to review the full prompt and preparation notes."
      />
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{question.title}</CardTitle>
        <CardDescription>
          {formatQuestionEnum(question.category)} · {formatQuestionEnum(question.difficulty)} · {formatQuestionEnum(question.questionType)}
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4 text-sm">
        <section>
          <h3 className="font-semibold">Question</h3>
          <p className="mt-2 whitespace-pre-wrap leading-6 text-muted-foreground">{question.questionText}</p>
        </section>
        {question.expectedAnswer ? (
          <section>
            <h3 className="font-semibold">Expected answer</h3>
            <p className="mt-2 whitespace-pre-wrap leading-6 text-muted-foreground">{question.expectedAnswer}</p>
          </section>
        ) : null}
        <section className="grid gap-3 md:grid-cols-2">
          <div>
            <h3 className="font-semibold">Keywords</h3>
            <p className="mt-2 text-muted-foreground">{question.keywords.length > 0 ? question.keywords.join(', ') : 'None'}</p>
          </div>
          <div>
            <h3 className="font-semibold">Tags</h3>
            <p className="mt-2 text-muted-foreground">{question.tags.length > 0 ? question.tags.join(', ') : 'None'}</p>
          </div>
        </section>
      </CardContent>
    </Card>
  );
}

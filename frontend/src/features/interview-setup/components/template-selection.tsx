import { CheckCircle2, Clock, FileQuestion, Layers3 } from 'lucide-react';
import { EmptyState } from '@/components/common/empty-state';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { formatQuestionEnum } from '@/features/questions/constants/question-options';
import { cn } from '@/lib/utils';
import type { InterviewTemplate } from '@/features/interview-setup/types/interview-setup.types';

export function TemplateSelection({
  templates,
  selectedTemplateId,
  onSelect,
}: {
  templates: InterviewTemplate[];
  selectedTemplateId: string;
  onSelect: (template: InterviewTemplate) => void;
}) {
  if (!templates.length) {
    return (
      <EmptyState
        icon={FileQuestion}
        title="No matching templates"
        description="Adjust the role, interview type, or difficulty to find published templates from the question bank."
      />
    );
  }

  return (
    <div className="grid gap-3">
      {templates.map((template) => {
        const selected = template.id === selectedTemplateId;

        return (
          <Card
            key={template.id}
            className={cn(
              'shadow-none transition-colors',
              selected ? 'border-primary bg-primary/5' : 'hover:border-primary/50',
            )}
          >
            <CardContent className="p-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold">{template.title}</h3>
                    {selected ? <CheckCircle2 className="h-4 w-4 text-primary" /> : null}
                  </div>
                  {template.description ? (
                    <p className="mt-1 line-clamp-2 text-sm leading-6 text-muted-foreground">{template.description}</p>
                  ) : null}
                  <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
                    <span className="rounded-md bg-muted px-2 py-1">{template.interviewType}</span>
                    <span className="rounded-md bg-muted px-2 py-1">{template.targetRole}</span>
                    <span className="rounded-md bg-muted px-2 py-1">{formatQuestionEnum(template.difficulty)}</span>
                  </div>
                </div>
                <Button
                  type="button"
                  variant={selected ? 'default' : 'outline'}
                  size="sm"
                  className="shrink-0"
                  onClick={() => onSelect(template)}
                >
                  {selected ? 'Selected' : 'Select'}
                </Button>
              </div>
              <div className="mt-4 grid gap-3 border-t pt-4 text-sm text-muted-foreground sm:grid-cols-2">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  {template.duration} minutes
                </div>
                <div className="flex items-center gap-2">
                  <Layers3 className="h-4 w-4" />
                  {template.totalQuestions} questions
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

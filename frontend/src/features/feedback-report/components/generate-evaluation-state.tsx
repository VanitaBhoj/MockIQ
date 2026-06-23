'use client';

import { ClipboardCheck } from 'lucide-react';
import { EmptyState } from '@/components/common/empty-state';
import { Button } from '@/components/ui/button';

export function GenerateEvaluationState({
  isGenerating,
  onGenerate,
}: {
  isGenerating: boolean;
  onGenerate: () => void;
}) {
  return (
    <EmptyState
      icon={ClipboardCheck}
      title="Evaluation is not generated yet"
      description="Generate the evaluation from submitted interview responses before creating a feedback report."
      action={
        <Button onClick={onGenerate} disabled={isGenerating}>
          <ClipboardCheck className="h-4 w-4" />
          {isGenerating ? 'Generating' : 'Generate evaluation'}
        </Button>
      }
    />
  );
}

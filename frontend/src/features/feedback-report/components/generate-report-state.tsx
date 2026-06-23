'use client';

import { FilePlus2 } from 'lucide-react';
import { EmptyState } from '@/components/common/empty-state';
import { Button } from '@/components/ui/button';

export function GenerateReportState({
  canGenerate,
  isGenerating,
  onGenerate,
}: {
  canGenerate: boolean;
  isGenerating: boolean;
  onGenerate: () => void;
}) {
  return (
    <EmptyState
      icon={FilePlus2}
      title={canGenerate ? 'Feedback report is not generated yet' : 'Evaluation required'}
      description={
        canGenerate
          ? 'Generate the report from the completed evaluation returned by the backend.'
          : 'A feedback report can be generated only after the session evaluation exists.'
      }
      action={
        canGenerate ? (
          <Button onClick={onGenerate} disabled={isGenerating}>
            <FilePlus2 className="h-4 w-4" />
            {isGenerating ? 'Generating' : 'Generate report'}
          </Button>
        ) : null
      }
    />
  );
}

'use client';

import type { Route } from 'next';
import Link from 'next/link';
import { BrainCircuit } from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { ErrorState } from '@/components/common/error-state';
import { InterviewSetupForm } from '@/features/interview-setup/components/interview-setup-form';
import { InterviewSetupSkeleton } from '@/features/interview-setup/components/interview-setup-skeleton';
import { useInterviewTemplatesQuery } from '@/features/interview-setup/api/interview-setup.queries';
import { normalizeApiError } from '@/services/api-client';

export function InterviewSetupPageContent() {
  const templatesQuery = useInterviewTemplatesQuery();

  return (
    <>
      <PageHeader
        title="Interview Setup"
        description="Configure a real backend-backed interview session."
        actions={(
          <Button asChild>
            <Link href={'/interview/adaptive' as Route}><BrainCircuit className="h-4 w-4" />Adaptive AI</Link>
          </Button>
        )}
      />
      {templatesQuery.isLoading ? <InterviewSetupSkeleton /> : null}
      {templatesQuery.isError ? (
        <ErrorState
          title="Unable to load interview templates"
          message={normalizeApiError(templatesQuery.error).message}
          actionLabel="Retry"
          onAction={() => void templatesQuery.refetch()}
        />
      ) : null}
      {templatesQuery.data ? <InterviewSetupForm templates={templatesQuery.data.items} /> : null}
    </>
  );
}

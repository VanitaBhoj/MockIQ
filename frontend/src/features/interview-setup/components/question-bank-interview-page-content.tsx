'use client';

import { ErrorState } from '@/components/common/error-state';
import { PageHeader } from '@/components/layout/page-header';
import { useInterviewTemplatesQuery } from '@/features/interview-setup/api/interview-setup.queries';
import { InterviewSetupForm } from '@/features/interview-setup/components/interview-setup-form';
import { InterviewSetupSkeleton } from '@/features/interview-setup/components/interview-setup-skeleton';
import { normalizeApiError } from '@/services/api-client';

export function QuestionBankInterviewPageContent() {
  const templatesQuery = useInterviewTemplatesQuery();

  return (
    <>
      <PageHeader title="Question Bank Interview" description="Configure a structured interview using a published question-bank template." />
      {templatesQuery.isLoading ? <InterviewSetupSkeleton /> : null}
      {templatesQuery.isError ? <ErrorState title="Unable to load interview templates" message={normalizeApiError(templatesQuery.error).message} actionLabel="Retry" onAction={() => void templatesQuery.refetch()} /> : null}
      {templatesQuery.data ? <InterviewSetupForm templates={templatesQuery.data.items} /> : null}
    </>
  );
}

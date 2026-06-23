'use client';

import { ErrorState } from '@/components/common/error-state';
import { LoadingState } from '@/components/common/loading-state';
import { PageHeader } from '@/components/layout/page-header';
import { useQuestionQuery, useUpdateQuestionMutation } from '@/features/questions/api/question.queries';
import { QuestionForm } from '@/features/questions/components/question-form';
import { QuestionPermissionState } from '@/features/questions/components/question-permission-state';
import { canManageQuestions } from '@/features/questions/lib/question-permissions';
import type { UpdateQuestionPayload } from '@/features/questions/types/question.types';
import { useAuth } from '@/providers/auth-provider';

export function EditQuestionPageContent({ questionId }: { questionId: string }) {
  const { user } = useAuth();
  const questionQuery = useQuestionQuery(questionId);
  const updateQuestion = useUpdateQuestionMutation(questionId);

  if (!canManageQuestions(user?.role)) {
    return (
      <>
        <PageHeader title="Edit Question" description="Update a reusable interview question." />
        <QuestionPermissionState />
      </>
    );
  }

  if (questionQuery.isLoading) {
    return <LoadingState label="Loading question" />;
  }

  if (questionQuery.isError || !questionQuery.data) {
    return (
      <ErrorState
        title="Question could not be loaded"
        message="Please try again."
        actionLabel="Retry"
        onAction={() => void questionQuery.refetch()}
      />
    );
  }

  return (
    <>
      <PageHeader title="Edit Question" description="Update a reusable interview question." />
      <QuestionForm
        mode="edit"
        question={questionQuery.data}
        isSubmitting={updateQuestion.isPending}
        error={updateQuestion.error}
        onSubmit={(values) => updateQuestion.mutate(values as UpdateQuestionPayload)}
      />
    </>
  );
}

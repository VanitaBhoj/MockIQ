'use client';

import { useRouter } from 'next/navigation';
import type { Route } from 'next';
import { PageHeader } from '@/components/layout/page-header';
import { QuestionForm } from '@/features/questions/components/question-form';
import { QuestionPermissionState } from '@/features/questions/components/question-permission-state';
import { useCreateQuestionMutation } from '@/features/questions/api/question.queries';
import { canManageQuestions } from '@/features/questions/lib/question-permissions';
import type { CreateQuestionPayload } from '@/features/questions/types/question.types';
import { useAuth } from '@/providers/auth-provider';

export function CreateQuestionPageContent() {
  const { user } = useAuth();
  const router = useRouter();
  const createQuestion = useCreateQuestionMutation();

  if (!canManageQuestions(user?.role)) {
    return (
      <>
        <PageHeader title="New Question" description="Create a reusable interview question." />
        <QuestionPermissionState />
      </>
    );
  }

  return (
    <>
      <PageHeader title="New Question" description="Create a reusable interview question." />
      <QuestionForm
        mode="create"
        isSubmitting={createQuestion.isPending}
        error={createQuestion.error}
        onSubmit={(values) => {
          createQuestion.mutate(values as CreateQuestionPayload, {
            onSuccess: (question) => router.replace(`/questions/${question.id}/edit` as Route),
          });
        }}
      />
    </>
  );
}

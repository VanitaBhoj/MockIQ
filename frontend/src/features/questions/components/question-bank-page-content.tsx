'use client';

import Link from 'next/link';
import type { Route } from 'next';
import { Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { useQuestionsQuery } from '@/features/questions/api/question.queries';
import { QuestionDetailCard } from '@/features/questions/components/question-detail-card';
import { QuestionFilters } from '@/features/questions/components/question-filters';
import { QuestionList } from '@/features/questions/components/question-list';
import { QuestionListSkeleton } from '@/features/questions/components/question-list-skeleton';
import { QuestionPagination } from '@/features/questions/components/question-pagination';
import { QuestionPermissionState } from '@/features/questions/components/question-permission-state';
import { canManageQuestions, canReadQuestions } from '@/features/questions/lib/question-permissions';
import type { Question, QuestionListFilters } from '@/features/questions/types/question.types';
import { useAuth } from '@/providers/auth-provider';
import { HelpCircle } from 'lucide-react';

export function QuestionBankPageContent() {
  const { user } = useAuth();
  const canRead = canReadQuestions(user?.role);
  const canManage = canManageQuestions(user?.role);
  const [filters, setFilters] = useState<QuestionListFilters>({ page: 1, limit: 10 });
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);
  const questionsQuery = useQuestionsQuery(filters);

  const items = questionsQuery.data?.items ?? [];
  const selected = useMemo(
    () => items.find((question) => question.id === selectedQuestion?.id) ?? selectedQuestion,
    [items, selectedQuestion],
  );

  if (!canRead) {
    return (
      <>
        <PageHeader title="Question Bank" description="Manage reusable interview questions." />
        <QuestionPermissionState />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Question Bank"
        description="Search, review, and manage reusable interview questions."
        actions={
          canManage ? (
            <Button asChild>
              <Link href={'/questions/new' as Route}>
                <Plus className="h-4 w-4" />
                New question
              </Link>
            </Button>
          ) : null
        }
      />
      <div className="grid gap-5">
        <QuestionFilters filters={filters} onChange={setFilters} />
        {questionsQuery.isLoading ? (
          <QuestionListSkeleton />
        ) : questionsQuery.isError ? (
          <ErrorState
            title="Questions could not be loaded"
            message="Please try again."
            actionLabel="Retry"
            onAction={() => void questionsQuery.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon={HelpCircle}
            title="No questions found"
            description="Questions matching the current filters will appear here."
            action={
              canManage ? (
                <Button asChild>
                  <Link href={'/questions/new' as Route}>Create question</Link>
                </Button>
              ) : null
            }
          />
        ) : (
          <div className="grid gap-5 xl:grid-cols-[1.25fr_0.75fr]">
            <div className="grid gap-4">
              <QuestionList
                questions={items}
                canManage={canManage}
                selectedQuestionId={selected?.id ?? null}
                onSelectQuestion={setSelectedQuestion}
              />
              {questionsQuery.data ? (
                <QuestionPagination
                  pagination={questionsQuery.data.pagination}
                  onPageChange={(page) => setFilters((current) => ({ ...current, page }))}
                />
              ) : null}
            </div>
            <QuestionDetailCard question={selected} />
          </div>
        )}
      </div>
    </>
  );
}

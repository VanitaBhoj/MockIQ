'use client';

import { useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import { ListChecks } from 'lucide-react';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { PageHeader } from '@/components/layout/page-header';
import { AIGenerationPanel } from '@/features/practice-plan/components/ai-generation-panel';
import {
  PracticePlanFilters,
  type PracticeTaskPriorityFilter,
  type PracticeTaskStatusFilter,
} from '@/features/practice-plan/components/practice-plan-filters';
import { PracticePlanSkeleton } from '@/features/practice-plan/components/practice-plan-skeleton';
import { PracticePlanSummary } from '@/features/practice-plan/components/practice-plan-summary';
import { PracticeTaskList } from '@/features/practice-plan/components/practice-task-list';
import {
  useGenerateAIPracticePlanMutation,
  useLatestEvaluatedSessionQuery,
  usePracticePlanQuery,
  useUpdatePracticeTaskMutation,
} from '@/features/practice-plan/api/practice-plan.queries';
import type { PracticeTaskStatus, ScoreTrendPoint } from '@/features/practice-plan/types/practice-plan.types';
import { normalizeApiError } from '@/services/api-client';

const getLatestPoint = (points: ScoreTrendPoint[]): ScoreTrendPoint | null =>
  [...points].sort((left, right) => new Date(right.evaluatedAt).getTime() - new Date(left.evaluatedAt).getTime())[0] ?? null;

export function PracticePlanPageContent() {
  const searchParams = useSearchParams();
  const sessionIdFromUrl = searchParams.get('sessionId');
  const [statusFilter, setStatusFilter] = useState<PracticeTaskStatusFilter>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<PracticeTaskPriorityFilter>('ALL');

  const planQuery = usePracticePlanQuery();
  const latestSessionQuery = useLatestEvaluatedSessionQuery();
  const updateTask = useUpdatePracticeTaskMutation();
  const generatePlan = useGenerateAIPracticePlanMutation();

  const latestPoint = useMemo(() => getLatestPoint(latestSessionQuery.data?.points ?? []), [latestSessionQuery.data?.points]);
  const generationSessionId = sessionIdFromUrl ?? latestPoint?.sessionId ?? null;
  const tasks = planQuery.data?.tasks ?? [];
  const filteredTasks = tasks.filter((task) => {
    const matchesStatus = statusFilter === 'ALL' || task.status === statusFilter;
    const matchesPriority = priorityFilter === 'ALL' || task.priority === priorityFilter;
    return matchesStatus && matchesPriority;
  });

  const updateStatus = (taskId: string, status: Exclude<PracticeTaskStatus, 'SKIPPED'>) => {
    updateTask.mutate({ taskId, payload: { status } });
  };

  const generate = (regenerate: boolean) => {
    if (!generationSessionId) {
      return;
    }

    generatePlan.mutate({ sessionId: generationSessionId, regenerate });
  };

  if (planQuery.isLoading) {
    return (
      <>
        <PageHeader title="Practice Plan" description="Loading backend practice tasks." />
        <PracticePlanSkeleton />
      </>
    );
  }

  if (planQuery.isError) {
    return (
      <>
        <PageHeader title="Practice Plan" description="Track assigned preparation tasks from completed interview evaluations." />
        <ErrorState
          title="Unable to load practice plan"
          message={normalizeApiError(planQuery.error).message}
          actionLabel="Retry"
          onAction={() => void planQuery.refetch()}
        />
      </>
    );
  }

  const progress = planQuery.data?.progress ?? {
    totalTasks: 0,
    pendingTasks: 0,
    inProgressTasks: 0,
    completedTasks: 0,
    progressPercentage: 0,
  };

  return (
    <>
      <PageHeader title="Practice Plan" description="Track preparation tasks generated from real evaluation weaknesses." />
      <div className="grid gap-5">
        <PracticePlanSummary progress={progress} />

        <AIGenerationPanel
          sessionId={generationSessionId}
          latestPoint={latestPoint}
          isGenerating={generatePlan.isPending}
          onGenerate={generate}
        />

        {tasks.length === 0 ? (
          <EmptyState
            icon={ListChecks}
            title="No practice tasks yet"
            description="Generate a practice plan from an evaluated session to create backend-saved tasks."
          />
        ) : (
          <>
            <PracticePlanFilters
              status={statusFilter}
              priority={priorityFilter}
              onStatusChange={setStatusFilter}
              onPriorityChange={setPriorityFilter}
            />
            <PracticeTaskList tasks={filteredTasks} isUpdating={updateTask.isPending} onUpdateStatus={updateStatus} />
          </>
        )}
      </div>
    </>
  );
}

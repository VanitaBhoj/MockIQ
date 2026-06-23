import { ListChecks } from 'lucide-react';
import { EmptyState } from '@/components/common/empty-state';
import { PracticeTaskCard } from '@/features/practice-plan/components/practice-task-card';
import type { PracticeTask, PracticeTaskStatus } from '@/features/practice-plan/types/practice-plan.types';

export function PracticeTaskList({
  tasks,
  isUpdating,
  onUpdateStatus,
}: {
  tasks: PracticeTask[];
  isUpdating: boolean;
  onUpdateStatus: (taskId: string, status: Exclude<PracticeTaskStatus, 'SKIPPED'>) => void;
}) {
  if (!tasks.length) {
    return (
      <EmptyState
        icon={ListChecks}
        title="No tasks match these filters"
        description="Adjust the filters or generate a practice plan from an evaluated interview."
      />
    );
  }

  return (
    <div className="grid gap-4">
      {tasks.map((task) => (
        <PracticeTaskCard key={task.id} task={task} isUpdating={isUpdating} onUpdateStatus={onUpdateStatus} />
      ))}
    </div>
  );
}

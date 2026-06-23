import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import type { PracticeTaskPriority, PracticeTaskStatus } from '@/features/practice-plan/types/practice-plan.types';

export type PracticeTaskStatusFilter = 'ALL' | Exclude<PracticeTaskStatus, 'SKIPPED'>;
export type PracticeTaskPriorityFilter = 'ALL' | PracticeTaskPriority;

export function PracticePlanFilters({
  status,
  priority,
  onStatusChange,
  onPriorityChange,
}: {
  status: PracticeTaskStatusFilter;
  priority: PracticeTaskPriorityFilter;
  onStatusChange: (status: PracticeTaskStatusFilter) => void;
  onPriorityChange: (priority: PracticeTaskPriorityFilter) => void;
}) {
  return (
    <Card>
      <CardContent className="grid gap-4 p-4 md:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="task-status">Status</Label>
          <select
            id="task-status"
            className="h-10 rounded-md border border-input bg-background px-3 text-sm"
            value={status}
            onChange={(event) => onStatusChange(event.target.value as PracticeTaskStatusFilter)}
          >
            <option value="ALL">All statuses</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In progress</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="task-priority">Priority</Label>
          <select
            id="task-priority"
            className="h-10 rounded-md border border-input bg-background px-3 text-sm"
            value={priority}
            onChange={(event) => onPriorityChange(event.target.value as PracticeTaskPriorityFilter)}
          >
            <option value="ALL">All priorities</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
        </div>
      </CardContent>
    </Card>
  );
}

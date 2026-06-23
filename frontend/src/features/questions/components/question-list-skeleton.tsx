import { Skeleton } from '@/components/ui/skeleton';

export function QuestionListSkeleton() {
  return (
    <div className="grid gap-4">
      <Skeleton className="h-20" />
      <Skeleton className="h-96" />
    </div>
  );
}

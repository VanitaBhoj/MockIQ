import { Skeleton } from '@/components/ui/skeleton';

export function PracticePlanSkeleton() {
  return (
    <div className="grid gap-5">
      <Skeleton className="h-36" />
      <Skeleton className="h-24" />
      <div className="grid gap-4">
        <Skeleton className="h-36" />
        <Skeleton className="h-36" />
        <Skeleton className="h-36" />
      </div>
    </div>
  );
}

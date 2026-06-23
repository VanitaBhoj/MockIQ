import { Skeleton } from '@/components/ui/skeleton';

export function InterviewSetupSkeleton() {
  return (
    <div className="grid gap-5">
      <Skeleton className="h-40" />
      <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
        <Skeleton className="h-96" />
        <Skeleton className="h-96" />
      </div>
    </div>
  );
}

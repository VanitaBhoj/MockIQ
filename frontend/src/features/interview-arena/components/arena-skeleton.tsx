import { Skeleton } from '@/components/ui/skeleton';

export function ArenaSkeleton() {
  return (
    <div className="grid gap-5">
      <Skeleton className="h-24" />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <Skeleton className="h-[34rem]" />
        <Skeleton className="h-[34rem]" />
      </div>
    </div>
  );
}

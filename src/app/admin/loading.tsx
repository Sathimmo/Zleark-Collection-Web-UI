import { Skeleton } from '@/components/ui/states';

export default function Loading() {
  return (
    <div role="status" aria-label="Loading">
      <Skeleton className="mt-1.5 h-14 w-64" />
      <div className="mt-7 grid gap-6 lg:grid-cols-[658fr_485fr]"><Skeleton className="h-[600px] rounded-panel" /><Skeleton className="h-[420px] rounded-panel" /></div>
    </div>
  );
}

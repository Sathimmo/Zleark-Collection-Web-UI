import { Skeleton } from '@/components/ui/states';

export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="mx-auto max-w-[1440px] px-4 pt-8 lg:px-12">
      <Skeleton className="h-14 w-72" />
      <div className="mt-8 grid grid-cols-2 gap-5 lg:grid-cols-4">{[1, 2, 3, 4].map((i) => <Skeleton key={i} className="aspect-square rounded-[30px]" />)}</div>
    </div>
  );
}

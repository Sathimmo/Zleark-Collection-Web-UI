import { cn } from '@/lib/utils';

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn('animate-pulse rounded-card bg-panel', className)} />;
}

export function EmptyState({ title, text, className }: { title: string; text?: string; className?: string }) {
  return (
    <div className={cn('py-10 text-center', className)}>
      <p className="font-bold">{title}</p>
      {text && <p className="mt-1.5 text-sm text-muted">{text}</p>}
    </div>
  );
}

export function ErrorText({ children, className }: { children: React.ReactNode; className?: string }) {
  if (!children) return null;
  return <p role="alert" className={cn('text-sm text-bad', className)}>{children}</p>;
}

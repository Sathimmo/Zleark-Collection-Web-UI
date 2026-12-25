import { useId, type ComponentProps, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Props = ComponentProps<'input'> & { label: string; error?: string; hint?: string; aside?: ReactNode; end?: ReactNode; on?: 'white' | 'panel'; compact?: boolean };

/** Label, text box, hint and error, connected for screen readers. */
export function Field({ label, error, hint, aside, end, on = 'white', compact, className, id: ownId, ...input }: Props) {
  const made = useId();
  const id = ownId ?? made;
  const note = error ?? hint;
  return (
    <div className={className}>
      <div className="mb-2.5 flex items-end justify-between"><label htmlFor={id} className={cn('text-xs', compact && 'font-medium')}>{label}</label>{aside}</div>
      <div className={cn('flex items-center rounded-field pr-5 pl-[18px] focus-within:outline-2 focus-within:outline-ink', compact ? 'h-[54px]' : 'h-14', on === 'white' ? 'bg-panel' : 'bg-white', error && 'outline-2 outline-bad')}>
        <input id={id} aria-invalid={!!error} aria-describedby={note ? `${id}-note` : undefined} className="h-full min-w-0 flex-1 bg-transparent outline-none" {...input} />
        {end}
      </div>
      {note && <p id={`${id}-note`} className={cn('mt-2 text-xs', error ? 'text-bad' : 'text-muted')}>{note}</p>}
    </div>
  );
}

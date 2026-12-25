'use client';
import { cn } from '@/lib/utils';

type Props<T extends string> = {
  label: string; value: T; options: { value: T; label: string }[]; onChange: (value: T) => void; on?: 'white' | 'panel'; className?: string; pill?: string;
};

/** One choice out of a few pills. */
export function Chips<T extends string>({ label, value, options, onChange, on = 'white', className, pill }: Props<T>) {
  return (
    <div role="group" aria-label={label} className={cn('flex flex-wrap gap-2', className)}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}
          className={cn('h-[46px] rounded-full px-5 font-bold', o.value === value ? 'bg-ink text-white' : on === 'white' ? 'bg-panel' : 'bg-white', pill)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

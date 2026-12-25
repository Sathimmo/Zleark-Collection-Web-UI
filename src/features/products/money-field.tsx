'use client';
import { useId } from 'react';
import { cn } from '@/lib/utils';

type Props = { label: string; value: string; onChange: (value: string) => void; big?: boolean; error?: string; className?: string };

/** A dollar amount with the $ in front. Only digits and one dot can be typed. */
export function MoneyField({ label, value, onChange, big, error, className }: Props) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="text-xs">{label}</label>
      <div className={cn('mt-2.5 flex items-center gap-1 rounded-[20px] bg-white px-[18px] font-bold tracking-[-0.02em] focus-within:outline-2 focus-within:outline-ink', big ? 'h-16 text-section' : 'h-15 text-[24px]', error && 'outline-2 outline-bad')}>
        <span aria-hidden>$</span>
        <input id={id} type="text" inputMode="decimal" autoComplete="off" maxLength={12} value={value} aria-invalid={!!error} aria-describedby={error ? `${id}-note` : undefined}
          onChange={(e) => { const next = e.target.value.replace(',', '.'); if (/^\d*\.?\d{0,2}$/.test(next)) onChange(next); }} className="h-full min-w-0 flex-1 bg-transparent outline-none" />
      </div>
      {error && <p id={`${id}-note`} className="mt-2 text-xs text-bad">{error}</p>}
    </div>
  );
}

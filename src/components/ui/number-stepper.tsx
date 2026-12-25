'use client';
import { useTranslations } from 'next-intl';

type Props = { value: number; max?: number; label: string; onChange: (value: number) => void };

/** The big stepper of the stock pages. The number can also be typed, for a delivery of 200 pieces. */
export function NumberStepper({ value, max = 1_000_000, label, onChange }: Props) {
  const t = useTranslations('common');
  const set = (n: number) => onChange(Math.min(Math.max(n, 1), Math.max(max, 1)));
  return (
    <div role="group" aria-label={t('quantityOf', { name: label })} className="flex h-12 w-[135px] items-center rounded-full bg-white">
      <button type="button" aria-label={t('less')} disabled={value <= 1} onClick={() => set(value - 1)} className="h-12 w-11 shrink-0 rounded-full disabled:text-muted">−</button>
      <input type="text" inputMode="numeric" aria-label={t('quantityOf', { name: label })} value={value} maxLength={7} onFocus={(e) => e.target.select()}
        onChange={(e) => { const digits = e.target.value.replace(/\D/g, ''); if (digits) set(Number(digits)); }}
        className="h-9 w-0 min-w-0 flex-1 rounded-lg bg-transparent text-center font-bold" />
      <button type="button" aria-label={t('more')} disabled={value >= max} onClick={() => set(value + 1)} className="h-12 w-11 shrink-0 rounded-full disabled:text-muted">+</button>
    </div>
  );
}

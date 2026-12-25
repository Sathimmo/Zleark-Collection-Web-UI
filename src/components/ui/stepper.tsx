'use client';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';

type Props = { value: number; min?: number; max?: number; label: string; onChange: (value: number) => void; disabled?: boolean; className?: string };

export function Stepper({ value, min = 1, max = 10_000, label, onChange, disabled, className }: Props) {
  const t = useTranslations('common');
  return (
    <div role="group" aria-label={t('quantityOf', { name: label })} className={cn('flex h-11 w-27 items-center justify-between rounded-full bg-white', className)}>
      <button type="button" aria-label={t('less')} disabled={disabled || value <= min} onClick={() => onChange(value - 1)}
        className="h-11 w-9 rounded-full pl-1.5 disabled:text-muted">−</button>
      <output className="font-bold">{value}</output>
      <button type="button" aria-label={t('more')} disabled={disabled || value >= max} onClick={() => onChange(value + 1)}
        className="h-11 w-9 rounded-full pr-1.5 disabled:text-muted">+</button>
    </div>
  );
}

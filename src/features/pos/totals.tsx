'use client';
import { useTranslations } from 'next-intl';
import { formatKhr, formatMoney } from '@/lib/money';
import { cn } from '@/lib/utils';
import type { Currency } from './types';

type Props = { roomy?: boolean; totals?: { currency: Currency; subtotal: number; discountTotal: number; total: number; totalKhr?: number | null } };

export function Totals({ totals, roomy }: Props) {
  const t = useTranslations('sell');
  const show = (n?: number) => (totals && n !== undefined ? formatMoney(n, totals.currency) : '…');
  return (
    <dl>
      {(!totals || totals.discountTotal > 0) && (
        <div className="mb-3 space-y-3">
          <div className="flex justify-between"><dt className="text-muted">{t('beforeDiscount')}</dt><dd>{show(totals?.subtotal)}</dd></div>
          <div className="flex justify-between font-bold text-good"><dt>{t('discount')}</dt><dd>{show(totals && -totals.discountTotal)}</dd></div>
        </div>
      )}
      <div className={cn('flex items-center justify-between', roomy ? 'pt-[9px]' : 'pt-1.5')}>
        <dt className="font-bold">{t('total')}</dt>
        <dd className="text-right">
          <span className={cn('block font-bold tracking-[-0.01em]', roomy ? 'text-total' : 'text-[32px] leading-[1.25]')}>{show(totals?.total)}</span>
          {totals?.totalKhr != null && <span className="mt-px block text-sm text-muted">{formatKhr(totals.totalKhr)}</span>}
        </dd>
      </div>
    </dl>
  );
}

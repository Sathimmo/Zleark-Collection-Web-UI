'use client';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { formatMoney } from '@/lib/money';
import { Totals } from './totals';
import type { Sale, Sizes } from './types';

/** The ticket on the payment pages: nothing can be changed here. */
export function SaleTicket({ sale, sizes, totalKhr, children }: { sale: Sale; sizes: Sizes; totalKhr: number | null; children: ReactNode }) {
  const t = useTranslations('sell');
  return (
    <section aria-label={t('ticket')} className="rounded-panel bg-panel p-7">
      <h2 className="font-display text-heading font-bold">{t('ticket')}</h2>
      <ul className="mt-[22px] space-y-6">
        {sale.lines.map((l) => {
          const size = sizes[l.variantId], detail = t('lineDetail', { quantity: l.quantity, price: formatMoney(l.unitPrice, sale.currency) });
          return <li key={l.variantId} className="flex items-start justify-between gap-4">
            <div>
              <p className="font-bold">{l.name}</p>
              <p className="mt-0.5 text-xs text-muted">
                {size ? t('withSize', { size, text: detail }) : detail}
                {l.staffDiscount && t('lineOff', { off: l.staffDiscount.type === 'PERCENT' ? `${l.staffDiscount.value}%` : formatMoney(l.staffDiscount.value, sale.currency) })}
              </p>
            </div>
            <p className="font-bold">{formatMoney(l.lineTotal, sale.currency)}</p>
          </li>;
        })}
      </ul>
      <hr className="my-[22px] border-line" />
      <Totals totals={{ ...sale, totalKhr }} />
      {children}
    </section>
  );
}

/** Same place and look as "Waiting for payment" in Figma, after the money is in. */
export function PaidBox({ sale }: { sale: Sale }) {
  const t = useTranslations('payment');
  return (
    <div role="status" className="mt-[22px] rounded-[20px] bg-good-soft px-[18px] py-5">
      <p className="font-bold">{t('received')}</p>
      <p className="mt-1 text-xs text-muted">{t('orderNumber', { number: sale.orderNumber })}</p>
    </div>
  );
}

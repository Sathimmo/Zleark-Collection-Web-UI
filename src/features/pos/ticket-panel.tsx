'use client';
import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { createSaleAction, quoteAction } from '@/actions/pos.action';
import { Button } from '@/components/ui/button';
import { EmptyState, ErrorText } from '@/components/ui/states';
import { Stepper } from '@/components/ui/stepper';
import { useErrorText } from '@/hooks/use-error-text';
import { formatMoney } from '@/lib/money';
import { unwrap } from '@/lib/result';
import { cn } from '@/lib/utils';
import { sizeOf } from '@/lib/variant';
import { parseDiscount, toInput, type TicketLine } from './ticket';
import { useTicket } from './ticket-provider';
import { Totals } from './totals';
import type { Currency, QuoteLine } from './types';

export function TicketPanel() {
  const t = useTranslations('sell');
  const errorText = useErrorText();
  const router = useRouter();
  const { ticket, dispatch, base } = useTicket();
  const [method, setMethod] = useState<'KHQR' | 'CASH'>('KHQR');
  const input = toInput(ticket);
  const [settled, setSettled] = useState(input);
  const now = JSON.stringify(input);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(JSON.parse(now)), 200);
    return () => clearTimeout(timer);
  }, [now]);

  const quote = useQuery({
    queryKey: ['pos-quote', settled], enabled: settled.length > 0, placeholderData: keepPreviousData, retry: false,
    queryFn: async () => unwrap(await quoteAction(settled)),
  });
  // Nobody may pay a total that belongs to an older ticket.
  const current = JSON.stringify(settled) === now && !quote.isPlaceholderData && !quote.isFetching && !quote.error ? quote.data : undefined;
  const pay = useMutation({
    mutationFn: async () => unwrap(await createSaleAction(ticket.key, input, method)),
    onSuccess: (sale) => router.push(`${base}/${method === 'KHQR' ? 'khqr' : 'cash'}/${sale.id}`),
  });
  const badDiscount = ticket.lines.some((l) => l.discount && l.discount.text.trim() !== '' && !parseDiscount(l.discount));
  const total = current && formatMoney(current.total, current.currency);

  return (
    <section aria-label={t('ticket')} className="rounded-panel bg-panel p-7">
      <div className="mb-[30px] flex items-center justify-between pt-1">
        <h2 className="font-display text-heading font-bold">{t('ticket')}</h2>
        {ticket.lines.length > 0 && <button type="button" className="mr-1.5 font-bold" onClick={() => dispatch({ type: 'clear' })}>{t('clear')}</button>}
      </div>
      {ticket.lines.length === 0 ? <EmptyState title={t('emptyTicket')} text={t('emptyTicketText')} /> : (
        <>
          <ul className="space-y-[18px]">
            {ticket.lines.map((line) => (
              <Line key={line.item.variantId} line={line} quoted={quote.error ? undefined : quote.data?.lines.find((l) => l.variantId === line.item.variantId)}
                currency={quote.data?.currency ?? line.item.currency} />
            ))}
          </ul>
          <ErrorText className="mt-4">{badDiscount ? t('badDiscount') : quote.error ? errorText(quote.error) : null}</ErrorText>
          <hr className="mt-[33px] mb-[22px] border-line" />
          <div aria-busy={!current} className={cn('transition-opacity', !current && 'opacity-50')}><Totals roomy totals={quote.error ? undefined : quote.data} /></div>
          <div role="group" aria-label={t('howToPay')} className="mt-[22px] grid grid-cols-2 gap-2.5">
            {(['KHQR', 'CASH'] as const).map((m) => (
              <button key={m} type="button" aria-pressed={method === m} onClick={() => setMethod(m)}
                className={cn('h-14 rounded-[20px] bg-white font-bold', method === m && 'ring-2 ring-ink ring-inset')}>{t(m)}</button>
            ))}
          </div>
          <ErrorText className="mt-4">{pay.error && errorText(pay.error)}</ErrorText>
          <Button className="mt-5" disabled={!current || badDiscount || pay.isPending || pay.isSuccess} onClick={() => pay.mutate()}>
            {!total ? t('counting') : method === 'KHQR' ? t('showKhqr', { total }) : t('takeCash', { total })}
          </Button>
        </>
      )}
    </section>
  );
}

function Line({ line, quoted, currency }: { line: TicketLine; quoted?: QuoteLine; currency: Currency }) {
  const t = useTranslations('sell');
  const { dispatch } = useTicket();
  const { item, quantity, discount } = line;
  const id = item.variantId;
  const size = sizeOf(item.attributes);
  const each = t('each', { price: formatMoney(item.price, item.currency) });
  const name = size ? t('nameSize', { name: item.name, size }) : item.name; // two sizes of one product sound different
  return (
    <li>
      <div className="flex items-center gap-3.5">
        <div className="min-w-0 flex-1" title={[item.sku, ...Object.values(item.attributes)].join(', ')}>
          <p className="max-w-[200px] leading-[1.3] font-bold">{item.name}</p>
          <p className="mt-px text-xs text-muted">{size ? t('withSize', { size, text: each }) : each}</p>
        </div>
        <Stepper value={quantity} min={0} max={Math.max(item.left, quantity)} label={name}
          onChange={(q) => dispatch(q === 0 ? { type: 'remove', variantId: id } : { type: 'quantity', variantId: id, quantity: q })} />
        <div className="w-[60px] shrink-0 text-right">
          <p className="font-bold">{quoted ? formatMoney(quoted.lineTotal, currency) : '…'}</p>
          {quoted?.before != null && <p className="mt-1 text-xs whitespace-nowrap text-muted">{t('was', { price: formatMoney(quoted.before, currency) })}</p>}
        </div>
      </div>
      {discount ? (
        <div className="mt-2.5 flex h-[54px] items-center rounded-field bg-white pr-5 pl-4 focus-within:outline-2 focus-within:outline-ink">
          <input autoFocus inputMode="decimal" aria-label={t('discountFor', { name })} value={discount.text} maxLength={9}
            onChange={(e) => dispatch({ type: 'discount', variantId: id, discount: { ...discount, text: e.target.value } })}
            className="h-full min-w-0 flex-1 bg-transparent font-bold outline-none" />
          {(['FIXED', 'PERCENT'] as const).map((type) => (
            <button key={type} type="button" aria-pressed={discount.type === type} aria-label={t(type === 'FIXED' ? 'dollars' : 'percent')}
              onClick={() => dispatch({ type: 'discount', variantId: id, discount: { ...discount, type } })}
              className={cn('size-11 rounded-[14px] font-bold', discount.type === type && 'bg-ink text-white')}>{type === 'FIXED' ? '$' : '%'}</button>
          ))}
          <button type="button" className="ml-3.5 text-sm text-muted" aria-label={t('removeDiscountFor', { name })}
            onClick={() => dispatch({ type: 'discount', variantId: id, discount: null })}>{t('remove')}</button>
        </div>
      ) : (
        <button type="button" className="mt-5 text-sm underline underline-offset-2"
          aria-label={t('addDiscountFor', { name })}
          onClick={() => dispatch({ type: 'discount', variantId: id, discount: { type: 'PERCENT', text: '' } })}>{t('addDiscount')}</button>
      )}
    </li>
  );
}

'use client';
import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { changeMethodAction, quoteCashAction, takeCashAction } from '@/actions/pos.action';
import { Button } from '@/components/ui/button';
import { ErrorText } from '@/components/ui/states';
import { useErrorText } from '@/hooks/use-error-text';
import { formatKhr, formatUsd } from '@/lib/money';
import { unwrap } from '@/lib/result';
import { cn } from '@/lib/utils';
import { PaidActions } from './paid-actions';
import { PaidBox, SaleTicket } from './sale-ticket';
import { useTicket } from './ticket-provider';
import { isPaid, type Sale, type Sizes } from './types';

const DOLLARS = [1, 5, 10, 20, 50, 100];
const RIEL = [1_000, 5_000, 10_000, 20_000, 50_000, 100_000];
const NOTHING = { receivedUsd: 0, receivedKhr: 0 };

export function CashScreen({ sale: first, sizes, totalKhr }: { sale: Sale; sizes: Sizes; totalKhr: number | null }) {
  const t = useTranslations('payment');
  const errorText = useErrorText();
  const router = useRouter();
  const { base, dispatch } = useTicket();
  // Only how many notes were pressed is counted here; their value and the change come from the backend.
  const [notes, setNotes] = useState(NOTHING);
  const none = notes.receivedUsd === 0 && notes.receivedKhr === 0;

  const quote = useQuery({
    queryKey: ['cash-quote', first.id, notes], queryFn: async () => unwrap(await quoteCashAction(first.id, notes)),
    enabled: !none && first.status === 'OPEN', placeholderData: keepPreviousData, retry: false,
  });
  const finish = useMutation({
    mutationFn: async () => unwrap(await takeCashAction(first.id, notes)),
    onSuccess: () => dispatch({ type: 'clear' }),
  });
  const toKhqr = useMutation({
    mutationFn: async () => unwrap(await changeMethodAction(first.id, 'KHQR')),
    onSuccess: () => router.replace(`${base}/khqr/${first.id}`),
  });
  const sale = finish.data ?? first;
  const paid = isPaid(sale);
  const counted = none ? undefined : quote.data;
  const fresh = !none && !quote.isPlaceholderData && !quote.isFetching && !quote.error;
  const change = paid ? sale : counted?.enough ? counted : null;
  const add = (key: keyof typeof NOTHING, value: number) => setNotes((n) => ({ ...n, [key]: n[key] + value }));
  const exact = () => setNotes(sale.currency === 'USD' ? { receivedUsd: sale.total, receivedKhr: 0 } : { receivedUsd: 0, receivedKhr: sale.total });

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[658fr_485fr]">
      <section aria-label={t('customerGave')} className="rounded-panel bg-panel p-8">
        <div className="flex min-h-[110px] items-end justify-between gap-4">
          <div aria-live="polite">
            <p className="text-muted">{t('customerGave')}</p>
            <p className="text-[56px] leading-[1.15] font-bold tracking-[-0.01em]">{none ? '$0' : counted?.valueUsd != null ? formatUsd(counted.valueUsd) : '…'}</p>
            <p className="mt-1 text-muted">{none ? 'KHR 0' : counted?.valueKhr != null ? formatKhr(counted.valueKhr) : '…'}</p>
          </div>
          <div className="flex items-center gap-[22px] pr-3">
            <Button variant="outline" size="sm" disabled={paid} onClick={exact}>{t('exact')}</Button>
            <button type="button" className="font-bold disabled:opacity-40" disabled={paid || none} onClick={() => setNotes(NOTHING)}>{t('clear')}</button>
          </div>
        </div>
        <NoteGroup title={t('dollarNotes')} disabled={paid} notes={DOLLARS} label={(n) => formatUsd(n)} onAdd={(n) => add('receivedUsd', n)} />
        <NoteGroup title={t('rielNotes')} disabled={paid} notes={RIEL} label={(n) => n.toLocaleString('en-US')} onAdd={(n) => add('receivedKhr', n)} />
      </section>
      <SaleTicket sale={sale} sizes={sizes} totalKhr={totalKhr}>
        {paid && <PaidBox sale={sale} />}
        <div aria-live="polite" className={cn('mt-[22px] rounded-[20px] px-[18px] py-[18px]', change ? 'bg-good-soft' : 'bg-white', !paid && !none && !fresh && 'opacity-60')}>
          <p className="font-bold">{t('giveBack')}</p>
          {change ? (
            <>
              <p className="mt-0.5 text-total font-bold tracking-[-0.01em]">{change.changeUsd != null ? formatUsd(change.changeUsd) : formatKhr(change.changeKhr ?? 0)}</p>
              {change.changeUsd != null && change.changeKhr != null && <p className="mt-1 text-xs text-muted">{t('orKhr', { amount: formatKhr(change.changeKhr) })}</p>}
            </>
          ) : <p className="mt-1 text-xs text-muted">{none ? t('pressNotes') : t('notEnough')}</p>}
        </div>
        {paid ? <PaidActions sale={sale} /> : (
          <>
            <ErrorText className="mt-4">{[quote.error, finish.error, toKhqr.error].filter(Boolean).map(errorText)[0]}</ErrorText>
            <Button size="md" className="mt-5" disabled={!fresh || !counted?.enough || finish.isPending} onClick={() => finish.mutate()}>{t('finish')}</Button>
            <Button size="md" variant="outline" className="mt-5" disabled={toKhqr.isPending || finish.isPending} onClick={() => toKhqr.mutate()}>{t('khqrInstead')}</Button>
          </>
        )}
      </SaleTicket>
    </div>
  );
}

function NoteGroup({ title, notes, label, onAdd, disabled }: { title: string; notes: number[]; label: (n: number) => string; onAdd: (n: number) => void; disabled: boolean }) {
  return (
    <div role="group" aria-label={title} className="mt-8">
      <h2 className="font-bold">{title}</h2>
      <div className="mt-3 grid grid-cols-3 gap-2.5">
        {notes.map((n) => <button key={n} type="button" disabled={disabled} onClick={() => onAdd(n)} className="h-15 rounded-[20px] bg-white font-bold disabled:opacity-50">{label(n)}</button>)}
      </div>
    </div>
  );
}

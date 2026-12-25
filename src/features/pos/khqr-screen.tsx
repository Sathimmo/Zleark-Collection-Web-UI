'use client';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { QRCodeSVG } from 'qrcode.react';
import { useEffect, useState } from 'react';
import { changeMethodAction, checkPaymentAction, startPaymentAction } from '@/actions/pos.action';
import { Button } from '@/components/ui/button';
import { ErrorText } from '@/components/ui/states';
import { useCountdown } from '@/hooks/use-countdown';
import { useErrorText } from '@/hooks/use-error-text';
import { formatKhr, formatMoney, formatUsd } from '@/lib/money';
import { unwrap } from '@/lib/result';
import { PaidActions } from './paid-actions';
import { PaidBox, SaleTicket } from './sale-ticket';
import { useTicket } from './ticket-provider';
import { isPaid, type Sale, type Sizes } from './types';

export function KhqrScreen({ sale: first, sizes, totalKhr }: { sale: Sale; sizes: Sizes; totalKhr: number | null }) {
  const t = useTranslations('payment');
  const errorText = useErrorText();
  const router = useRouter();
  const { base, dispatch } = useTicket();
  const [asked, setAsked] = useState(false);

  const code = useQuery({
    queryKey: ['khqr', first.id], queryFn: async () => unwrap(await startPaymentAction(first.id)),
    enabled: first.status === 'OPEN', staleTime: Infinity, retry: 1,
  });
  const left = useCountdown(code.data?.expiresAt ?? null);
  // Asks by itself every 4 seconds while the sale is open, also just after the code ran out.
  const check = useQuery({
    queryKey: ['pos-check', first.id], queryFn: async () => unwrap(await checkPaymentAction(first.id)), initialData: first, staleTime: 0,
    enabled: !!code.data, retry: false,
    refetchInterval: (q) => (q.state.data?.status === 'OPEN' ? 4_000 : false),
  });
  const sale = check.data;
  const paid = isPaid(sale);
  useEffect(() => { if (paid) dispatch({ type: 'clear' }); }, [paid, dispatch]);

  const toCash = useMutation({
    mutationFn: async () => unwrap(await changeMethodAction(first.id, 'CASH')),
    onSuccess: () => router.replace(`${base}/cash/${first.id}`),
  });
  const expired = left === 0;
  const { qr, amountUsd } = code.data ?? {};
  const amountKhr = code.data?.amountKhr ?? totalKhr;
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[658fr_485fr]">
      <section aria-label={t('khqrTitle')} className="flex justify-center rounded-panel bg-panel p-8">
        <div className="flex w-full max-w-[380px] flex-col items-center rounded-[28px] bg-white px-10 pt-7 pb-8">
          <h2 className="font-display text-[24px] font-bold">{t('khqr')}</h2>
          <p className="mt-2 text-muted">{t('shopName')}</p>
          <p className="mt-2 text-title font-bold tracking-[-0.01em]">{amountUsd != null ? formatUsd(amountUsd) : formatMoney(sale.total, sale.currency)}</p>
          {amountKhr != null && <p className="text-muted">{formatKhr(amountKhr)}</p>}
          <div className="relative mt-6 flex size-[272px] items-center justify-center">
            {qr && !paid && !expired && <QRCodeSVG value={qr} size={272} marginSize={0} fgColor="#1c1c1c" title={t('qrLabel')} />}
            {code.isFetching && !qr && <p role="status" className="text-muted">{t('making')}</p>}
            {paid && <p className="font-bold text-good">{t('received')}</p>}
            {!paid && expired && <Button size="sm" onClick={() => code.refetch()} disabled={code.isFetching}>{t('newCode')}</Button>}
            {code.error && !qr && <Button size="sm" onClick={() => code.refetch()}>{t('tryAgain')}</Button>}
          </div>
          <p className="mt-6 text-center">{t('scanWith')}</p>
        </div>
      </section>
      <SaleTicket sale={sale} sizes={sizes} totalKhr={amountKhr}>
        {paid ? <><PaidBox sale={sale} /><PaidActions sale={sale} /></> : (
          <>
            <div role="status" className="mt-[22px] rounded-[20px] bg-white px-[18px] py-5">
              <p className="font-bold">{sale.status === 'CANCELLED' ? t('cancelled') : expired ? t('codeEnded') : t('waiting')}</p>
              <p className="mt-1 text-xs text-muted">
                {expired ? t('codeEndedText') : left === null ? t('codeWorks') : t('codeWorksFor', { time: `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` })}
              </p>
            </div>
            <ErrorText className="mt-4">
              {code.error ? errorText(code.error) : toCash.error ? errorText(toCash.error) : asked && !check.isFetching ? (check.error ? errorText(check.error) : t('notYet')) : null}
            </ErrorText>
            <Button size="md" className="mt-5" disabled={check.isFetching && asked} onClick={() => { setAsked(true); void check.refetch(); }}>{t('check')}</Button>
            <Button size="md" variant="outline" className="mt-5" disabled={toCash.isPending} onClick={() => toCash.mutate()}>{t('cashInstead')}</Button>
          </>
        )}
      </SaleTicket>
    </div>
  );
}

'use client';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { QRCodeCanvas, QRCodeSVG } from 'qrcode.react';
import { useEffect, useRef } from 'react';
import { checkOnlinePaymentAction, payAnotherWayAction, startOnlinePaymentAction } from '@/actions/checkout.action';
import { Button } from '@/components/ui/button';
import { ErrorText } from '@/components/ui/states';
import { ShopHeading } from '@/features/shop/product-card';
import { useCountdown } from '@/hooks/use-countdown';
import { useErrorText } from '@/hooks/use-error-text';
import { saveFile } from '@/lib/download';
import { formatKhr, formatMoney } from '@/lib/money';
import { ResultError, unwrap } from '@/lib/result';
import type { CustomerOrder } from './types';

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

export function ScanToPay({ order }: { order: CustomerOrder }) {
  const t = useTranslations('scan');
  const errorText = useErrorText();
  const router = useRouter();
  const canvas = useRef<HTMLCanvasElement>(null);
  const left = useCountdown(order.expiresAt);
  const over = left === 0;
  const code = useQuery({
    queryKey: ['online-khqr', order.id], enabled: !over, staleTime: Infinity,
    queryFn: async () => { const p = unwrap(await startOnlinePaymentAction(order.id)); if (p.type !== 'KHQR') throw new ResultError('WRONG_PAYMENT_METHOD'); return p; },
    // The payment is made a moment after the order.
    retry: (count, e) => e instanceof ResultError && e.code === 'PAYMENT_NOT_FOUND' && count < 6, retryDelay: 1_000,
  });
  // One code works 5 minutes, the order 15: get the next code by itself.
  const codeLeft = useCountdown(code.data?.codeEndsAt ?? null);
  const { refetch, isFetching } = code;
  useEffect(() => { if (codeLeft === 0 && !over && !isFetching) void refetch(); }, [codeLeft, over, isFetching, refetch]);

  const check = useQuery({
    queryKey: ['online-check', order.id], enabled: !!code.data, retry: false,
    queryFn: async () => unwrap(await checkOnlinePaymentAction(order.id)),
    refetchInterval: (q) => (q.state.data === undefined || q.state.data === 'PENDING' ? 4_000 : false),
  });
  const paid = check.data === 'SUCCEEDED';
  useEffect(() => { if (paid) router.replace(`/checkout/done/${order.id}`); }, [paid, router, order.id]);
  const ended = over || check.data === 'CANCELLED' || check.data === 'FAILED';

  const change = useMutation({
    mutationFn: async () => { unwrap(await payAnotherWayAction(order.id)); },
    onSuccess: () => router.replace('/checkout'),
    // The customer paid in the last second.
    onError: (e) => { if (e instanceof ResultError && /PAID|INVALID_ORDER_STATUS/.test(e.code)) router.replace(`/checkout/done/${order.id}`); },
  });
  const { total, currency, khr } = order.totals;
  return (
    <div className="grid items-center gap-10 lg:grid-cols-[560fr_704fr] lg:gap-20">
      <section aria-label={t('payWith')} className="flex flex-col items-center rounded-panel bg-panel px-4 pt-11 pb-10 text-center">
        <p className="text-faint">{t('payWith')}</p>
        <p className="mt-[7px] font-display text-display font-extrabold">{formatMoney(total, currency)}</p>
        {khr != null && <p className="mt-[7px] text-faint">{formatKhr(khr)}</p>}
        <div className="mt-7 flex aspect-square w-full max-w-[364px] items-center justify-center rounded-[30px] bg-white p-8">
          {code.data && !ended ? <QRCodeSVG value={code.data.qr} size={300} marginSize={0} fgColor="#1c1c1c" title={t('qrLabel')} className="h-auto w-full" />
            : <p role="status" className="text-muted">{ended ? t('ended') : code.error ? errorText(code.error) : t('making')}</p>}
          {code.data && <QRCodeCanvas ref={canvas} value={code.data.qr} size={900} marginSize={4} className="hidden" />}
        </div>
        <p className="mt-[27px] flex h-[46px] items-center gap-2.5 rounded-full bg-white px-[22px] text-xs text-muted">{t('timeLeft')}<span role="timer" className="text-sm font-semibold text-ink">{left === null ? '…' : clock(left)}</span></p>
      </section>
      <div>
        <ShopHeading as="h1">{t('title')}</ShopHeading>
        <ol className="mt-[38px] space-y-7">
          {([1, 2, 3] as const).map((n) => (
            <li key={n} className="flex gap-[18px]">
              <span aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-full bg-panel text-xs font-semibold">{n}</span>
              <div><p className="text-sm font-semibold">{t(`step${n}`)}</p><p className="mt-2 text-faint">{t(`step${n}Text`)}</p></div>
            </li>
          ))}
        </ol>
        <Button size="shopWide" className="mt-[39px]" disabled={!code.data || ended} onClick={() => { if (canvas.current) saveFile(canvas.current.toDataURL('image/png'), `zleerk-khqr-${order.number}.png`); }}>{t('save')}</Button>
        <Button size="shopWide" variant="outline" className="mt-2.5" disabled={change.isPending || change.isSuccess} onClick={() => change.mutate()}>{t('another')}</Button>
        <ErrorText className="mt-4">{change.error && errorText(change.error)}</ErrorText>
        <p className="mt-[37px] text-xs text-faint">{t('hold')}</p>
      </div>
    </div>
  );
}

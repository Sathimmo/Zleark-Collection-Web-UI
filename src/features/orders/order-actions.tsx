'use client';
import { useTranslations } from 'next-intl';
import { useState, useTransition } from 'react';
import { approveRefundAction, moveOrderAction, refuseRefundAction } from '@/actions/admin.action';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { ErrorText } from '@/components/ui/states';
import { useErrorText } from '@/hooks/use-error-text';
import type { Result } from '@/lib/result';
import { NEXT, type OpenOrder } from './types';

/** The next step of the open order. The page loads again by itself after each one. */
export function OrderActions({ order, amount, mayDecide }: { order: OpenOrder; amount: string; mayDecide: boolean }) {
  const t = useTranslations('orders');
  const errorText = useErrorText();
  const [busy, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [refusing, setRefusing] = useState(false);
  const [reason, setReason] = useState('');
  const run = (action: () => Promise<Result<void>>) => start(async () => { const done = await action(); setError(done.ok ? null : errorText(done.code)); });
  const next = NEXT[order.step];
  const { refund } = order;
  return (
    <>
      {next && <Button size="md" disabled={busy} onClick={() => run(() => moveOrderAction(order.id, next))}>{next === 'pack' ? t('pack') : next === 'send' ? t('send') : order.delivery ? t('delivered') : t('pickedUp')}</Button>}
      {refund && order.step === 'REFUND_WAITING' && (mayDecide ? (
        <div className="space-y-2.5">
          <Button size="md" disabled={busy} onClick={() => run(() => approveRefundAction(refund.id))}>{t('approve', { amount })}</Button>
          {refusing && <Field on="panel" label={t('refuseWhy')} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} autoFocus />}
          <Button size="md" variant="outline" disabled={busy || (refusing && !reason.trim())} onClick={() => (refusing ? run(() => refuseRefundAction(refund.id, reason)) : setRefusing(true))}>{t('refuse')}</Button>
        </div>
      ) : <p className="text-sm text-muted">{t('onlyAdmin')}</p>)}
      {order.step === 'REFUND_APPROVED' && <p className="text-sm text-muted">{t('sendBack', { amount })}</p>}
      <ErrorText className="mt-3">{error}</ErrorText>
    </>
  );
}

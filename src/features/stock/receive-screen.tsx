'use client';
import { useMutation } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { receiveGoodsAction } from '@/actions/stock.action';
import { Button } from '@/components/ui/button';
import { Chips } from '@/components/ui/chips';
import { Field } from '@/components/ui/field';
import { ErrorText } from '@/components/ui/states';
import { useErrorText } from '@/hooks/use-error-text';
import { useSaved } from '@/hooks/use-saved';
import { unwrap } from '@/lib/result';
import { countPieces, Picker, Pieces, toLines, type PickedLine } from './picker';
import { PLACES, type Place, type StockRow } from './types';

type Delivery = { key: string; supplier: string; place: Place; lines: PickedLine[] };
const EMPTY: Delivery = { key: '', supplier: '', place: 'WAREHOUSE', lines: [] };

export function ReceiveScreen({ rows, userId }: { rows: StockRow[]; userId: string }) {
  const t = useTranslations('stock');
  const errorText = useErrorText();
  const router = useRouter();
  const [delivery, save] = useSaved(`zleerk-receive:${userId}`, EMPTY);
  const [tried, setTried] = useState(false);
  const byId = useMemo(() => new Map(rows.map((r) => [r.variantId, r])), [rows]);
  const { place, lines } = delivery;

  const send = useMutation({
    mutationFn: async () => { unwrap(await receiveGoodsAction(delivery.key, delivery.supplier, place, toLines(lines))); return countPieces(lines); },
    onSuccess: () => {
      save(() => EMPTY); setTried(false);
      router.refresh();
      setTimeout(() => router.refresh(), 2_500); // the backend adds the pieces a moment later
    },
  });
  // Something else to send, so also a new Idempotency-Key.
  const change = (patch: Partial<Delivery>) => { if (!send.isPending) { send.reset(); save((d) => ({ ...d, ...patch, key: crypto.randomUUID() })); } };
  const noSupplier = !delivery.supplier.trim();
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[686fr_457fr]">
      <Picker lines={lines} onChange={(next) => change({ lines: next })} info={({ product, quantity }) => {
        const before = byId.get(product.variantId)?.[place] ?? 0;
        return <p>{t('fromTo', { place: t(place), before, after: before + quantity })}</p>;
      }} />
      <section aria-label={t('delivery')} className="rounded-panel bg-panel p-7">
        <h2 className="font-display text-heading font-bold">{t('delivery')}</h2>
        <Field className="mt-6" on="panel" label={t('supplier')} placeholder={t('supplierHint')} maxLength={160} autoComplete="off" value={delivery.supplier}
          onChange={(e) => change({ supplier: e.target.value })} error={tried && noSupplier ? t('needSupplier') : undefined} />
        <p className="mt-6 mb-3 text-xs" aria-hidden>{t('putIn')}</p>
        <Chips label={t('putIn')} value={place} onChange={(p) => change({ place: p })} on="panel" pill="h-12 min-w-[121px]" options={PLACES.map((p) => ({ value: p, label: t(p) }))} />
        <Pieces lines={lines} />
        <ErrorText className="mt-4">{send.error && errorText(send.error)}</ErrorText>
        {send.isSuccess && <p role="status" className="mt-4 text-sm text-good">{t('added', { count: send.data })}</p>}
        <Button size="md" className="mt-5" disabled={!lines.length || send.isPending} onClick={() => { setTried(true); if (!noSupplier) send.mutate(); }}>{t('add')}</Button>
      </section>
    </div>
  );
}

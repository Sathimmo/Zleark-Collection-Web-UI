'use client';
import { useMutation } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useMemo } from 'react';
import { moveStockAction } from '@/actions/stock.action';
import { Button } from '@/components/ui/button';
import { ErrorText } from '@/components/ui/states';
import { useErrorText } from '@/hooks/use-error-text';
import { useSaved } from '@/hooks/use-saved';
import { unwrap } from '@/lib/result';
import { countPieces, Picker, Pieces, toLines, type PickedLine } from './picker';
import { otherPlace, type Place, type StockRow } from './types';

type Move = { key: string; from: Place; lines: PickedLine[] };
const EMPTY: Move = { key: '', from: 'WAREHOUSE', lines: [] };

export function MoveScreen({ rows, userId }: { rows: StockRow[]; userId: string }) {
  const t = useTranslations('stock');
  const errorText = useErrorText();
  const router = useRouter();
  const [move, save] = useSaved(`zleerk-move:${userId}`, EMPTY);
  const byId = useMemo(() => new Map(rows.map((r) => [r.variantId, r])), [rows]);
  const { from, lines } = move;
  const to = otherPlace(from);
  // Pieces held for orders stay in the shop.
  const free = (id: string) => { const row = byId.get(id); return row ? (from === 'SHOP' ? row.canSell : row.WAREHOUSE) : 0; };

  const send = useMutation({
    mutationFn: async () => { unwrap(await moveStockAction(move.key, from, toLines(lines))); return countPieces(lines); },
    onSuccess: () => { save((m) => ({ ...EMPTY, from: m.from })); router.refresh(); },
  });
  const change = (patch: Partial<Move>) => { if (!send.isPending) { send.reset(); save((m) => ({ ...m, ...patch, key: crypto.randomUUID() })); } };
  const short = lines.find((l) => l.quantity > free(l.product.variantId));
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[686fr_457fr]">
      <Picker lines={lines} max={free} onChange={(next) => change({ lines: next })} info={({ product, quantity }) => {
        const row = byId.get(product.variantId);
        return (
          <>
            <p>{t('fromTo', { place: t(from), before: row?.[from] ?? 0, after: (row?.[from] ?? 0) - quantity })}</p>
            <p>{t('fromTo', { place: t(to), before: row?.[to] ?? 0, after: (row?.[to] ?? 0) + quantity })}</p>
          </>
        );
      }} />
      <section aria-label={t('thisMove')} className="rounded-panel bg-panel p-7">
        <h2 className="mb-[22px] font-display text-heading font-bold">{t('thisMove')}</h2>
        <dl aria-live="polite" className="space-y-2.5">
          {([['from', from], ['to', to]] as const).map(([label, place]) => (
            <div key={label} className="rounded-field bg-white px-[18px] py-[17px]"><dt className="text-xs text-muted">{t(label)}</dt><dd className="mt-1.5 font-bold">{t(place)}</dd></div>
          ))}
        </dl>
        <Button size="xs" variant="outline" className="mt-2.5" onClick={() => change({ from: to })}>{t('swap')}</Button>
        <Pieces lines={lines} />
        <ErrorText className="mt-4">
          {send.error ? errorText(send.error) : short ? `${short.product.name}: ${t('tooMany', { count: Math.max(free(short.product.variantId), 0) })}` : null}
        </ErrorText>
        {send.isSuccess && <p role="status" className="mt-4 text-sm text-good">{t('moved', { count: send.data })}</p>}
        <Button size="md" className="mt-5" disabled={!lines.length || !!short || send.isPending} onClick={() => send.mutate()}>{t('move')}</Button>
      </section>
    </div>
  );
}

'use client';
import { useMutation } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { findProductsAction, saveCountAction } from '@/actions/stock.action';
import { ScanBar } from '@/components/scan-bar';
import { Button } from '@/components/ui/button';
import { Chips } from '@/components/ui/chips';
import { EmptyState, ErrorText } from '@/components/ui/states';
import { useErrorText } from '@/hooks/use-error-text';
import { useSaved } from '@/hooks/use-saved';
import { unwrap } from '@/lib/result';
import { cn } from '@/lib/utils';
import { countSummary, type Counts } from './count';
import { ProductName } from './stock-screen';
import { PLACES, REASONS, type Place, type Reason, type StockRow } from './types';

type Draft = { place: Place; reason: Reason } & Record<Place, Counts>;
const EMPTY: Draft = { place: 'SHOP', reason: 'lost', SHOP: {}, WAREHOUSE: {} };

export function CountScreen({ rows, userId }: { rows: StockRow[]; userId: string }) {
  const t = useTranslations('stock');
  const errorText = useErrorText();
  const router = useRouter();
  const [draft, save] = useSaved(`zleerk-count:${userId}`, EMPTY);
  const [text, setText] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const { place, reason } = draft;
  const counts = draft[place];
  const { lines, missing, extra } = countSummary(rows, place, counts);

  const send = useMutation({
    mutationFn: async () => unwrap(await saveCountAction(place, lines.map(({ variantId, counted }) => ({ variantId, counted })), missing || extra ? t(reason) : undefined)),
    onSuccess: () => { save((d) => ({ ...d, [place]: {} })); router.refresh(); },
  });
  const change = (next: (d: Draft) => Draft) => { if (!send.isPending) { send.reset(); save(next); } };

  const words = text.trim().toLowerCase().split(/\s+/);
  const shown = rows.filter((r) => words.every((w) => `${r.name} ${r.details}`.toLowerCase().includes(w)));
  async function onEnter(code: string) {
    setMessage(null);
    const only = shown.length === 1 && text ? shown[0]!.variantId : null;
    const found = only ? null : await findProductsAction(code);
    if (found && !found.ok) return setMessage(errorText(found.code));
    const id = only ?? (found?.data.exact ? found.data.products[0]!.variantId : null);
    if (!id) return found?.data.products.length ? undefined : setMessage(t('notFound'));
    setText('');
    setTimeout(() => {
      const box = document.getElementById(`count-${id}`);
      if (!box) return setMessage(t('notFound'));
      box.focus();
      box.scrollIntoView({ block: 'center' });
    });
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[686fr_457fr]">
      <section aria-label={t('products')} className="min-w-0">
        <ScanBar label={t('countScan')} value={text} onChange={setText} onEnter={onEnter} />
        <ErrorText className="mt-3 px-6">{message}</ErrorText>
        <div className="mt-[18px] overflow-x-auto rounded-panel bg-panel px-5 py-[15px] xl:px-7">
          {shown.length === 0 ? <EmptyState title={t(rows.length ? 'noneHere' : 'empty')} text={t(rows.length ? 'notFound' : 'emptyText')} /> : (
            <table className="w-full min-w-[400px] table-fixed text-right">
              <thead className="text-xs text-muted">
                <tr className="h-[50px] border-b border-line [&>th]:font-normal">
                  <th scope="col" className="text-left">{t('product')}</th><th scope="col" className="w-[16.500%]">{t('inSystem')}</th>
                  <th scope="col" className="w-[17.800%]">{t('counted')}</th><th scope="col" className="w-[18.100%] pr-3">{t('difference')}</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((r) => {
                  const typed = counts[r.variantId] ?? '';
                  const difference = Number(typed) - r[place];
                  return (
                    <tr key={r.variantId} className="h-[69px] border-b border-line last:border-0">
                      <th scope="row" className="pr-3 text-left"><ProductName product={r} /></th>
                      <td>{r[place]}</td>
                      <td>
                        <input id={`count-${r.variantId}`} type="text" inputMode="numeric" autoComplete="off" maxLength={14} value={typed} aria-label={t('countedOf', { name: `${r.name}, ${r.details}` })}
                          onFocus={(e) => e.target.select()} onChange={(e) => { const value = e.target.value.replace(/\D/g, '').slice(0, 6); change((d) => ({ ...d, [place]: { ...d[place], [r.variantId]: value } })); }}
                          className="h-12 w-[60px] rounded-field xl:w-[75px] bg-white text-center font-bold" />
                      </td>
                      <td className={cn('pr-3 font-bold', !typed ? 'font-normal' : difference < 0 ? 'text-bad' : 'text-good')}>
                        {typed ? (difference > 0 ? `+${difference}` : difference) : <><span aria-hidden>-</span><span className="sr-only">{t('notCounted')}</span></>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>
      <section aria-label={t('thisCount')} className="rounded-panel bg-panel p-7">
        <h2 className="font-display text-heading font-bold">{t('thisCount')}</h2>
        <p className="mt-6 mb-3 text-xs" aria-hidden>{t('where')}</p>
        <Chips label={t('where')} value={place} onChange={(p) => change((d) => ({ ...d, place: p }))} on="panel" pill="h-12 min-w-[121px]" options={PLACES.map((p) => ({ value: p, label: t(p) }))} />
        <hr className="mt-[22px] border-line" />
        <dl className="mt-[25px] space-y-[16.5px] [&>div]:flex [&>div]:justify-between [&_dd]:font-bold">
          <div><dt>{t('counted')}</dt><dd>{t('progress', { done: lines.length, all: rows.length })}</dd></div>
          <div><dt>{t('missing')}</dt><dd className={missing ? 'text-bad' : undefined}>{missing}</dd></div>
          <div><dt>{t('extra')}</dt><dd>{extra}</dd></div>
        </dl>
        <p className="mt-[26px] mb-3 text-xs" aria-hidden>{t('why')}</p>
        <Chips label={t('why')} value={reason} onChange={(r) => change((d) => ({ ...d, reason: r }))} on="panel" pill="h-12" options={REASONS.map((r) => ({ value: r, label: t(r) }))} />
        <ErrorText className="mt-4">{send.error && errorText(send.error)}</ErrorText>
        {send.isSuccess && <p role="status" className="mt-4 text-sm text-good">{t('saved')}</p>}
        <Button size="md" className="mt-5" disabled={!lines.length || send.isPending} onClick={() => send.mutate()}>{t('save')}</Button>
      </section>
    </div>
  );
}

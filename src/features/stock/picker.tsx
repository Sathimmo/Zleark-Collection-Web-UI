'use client';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useEffect, useState, type ReactNode } from 'react';
import { findProductsAction } from '@/actions/stock.action';
import { ScanBar } from '@/components/scan-bar';
import { NumberStepper } from '@/components/ui/number-stepper';
import { EmptyState, ErrorText } from '@/components/ui/states';
import { useErrorText } from '@/hooks/use-error-text';
import { unwrap } from '@/lib/result';
import { ProductName } from './stock-screen';
import type { StockProduct } from './types';

export type PickedLine = { product: StockProduct; quantity: number };
type Props = { lines: PickedLine[]; onChange: (lines: PickedLine[]) => void; info: (line: PickedLine) => ReactNode; max?: (id: string) => number };

/** Scan bar and list of the pages Receive goods and Move stock. */
export function Picker({ lines, onChange, info, max }: Props) {
  const t = useTranslations('stock');
  const errorText = useErrorText();
  const [text, setText] = useState('');
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  useEffect(() => {
    const timer = setTimeout(() => setQuery(text.trim()), 300);
    return () => clearTimeout(timer);
  }, [text]);
  const search = useQuery({ queryKey: ['stock-search', query], queryFn: async () => unwrap(await findProductsAction(query)), enabled: query.length > 0 });

  function add(product: StockProduct) {
    setMessage(null); setText(''); setQuery('');
    const old = lines.find((l) => l.product.variantId === product.variantId);
    const limit = max?.(product.variantId) ?? Infinity;
    if ((old?.quantity ?? 0) + 1 > limit) return setMessage(t('tooMany', { count: Math.max(limit, 0) }));
    onChange(old ? lines.map((l) => (l === old ? { ...l, quantity: l.quantity + 1 } : l)) : [...lines, { product, quantity: 1 }]);
  }
  async function onEnter(code: string) {
    const found = await findProductsAction(code);
    if (!found.ok) return setMessage(errorText(found.code));
    if (found.data.exact) return add(found.data.products[0]!);
    setText(code); setQuery(code);
  }

  return (
    <section aria-label={t('products')} className="min-w-0">
      <div className="relative">
        <ScanBar label={t('scan')} value={text} onChange={setText} onEnter={onEnter} />
        {query && text && (
          <div className="absolute inset-x-0 top-full z-10 mt-2 max-h-[340px] overflow-y-auto rounded-card border border-line bg-white p-2">
            {search.data?.products.length ? (
              <ul aria-label={t('results')}>
                {search.data.products.map((p) => (
                  <li key={p.variantId}><button type="button" onClick={() => add(p)} className="w-full rounded-field px-4 py-2.5 text-left hover:bg-panel"><ProductName product={p} /></button></li>
                ))}
              </ul>
            ) : <p role="status" className="px-4 py-3 text-muted">{search.error ? errorText(search.error) : search.data ? t('notFound') : t('searching')}</p>}
          </div>
        )}
      </div>
      <ErrorText className="mt-3 px-6">{message}</ErrorText>
      <div className="mt-[18px] rounded-panel bg-panel px-5 py-[9px] xl:px-7">
        {lines.length === 0 ? <EmptyState title={t('listEmpty')} text={t('listEmptyText')} /> : (
          <ul>
            {lines.map((l) => (
              <li key={l.product.variantId} className="grid min-h-[85px] grid-cols-[minmax(0,1fr)_135px_auto] items-center py-3 xl:grid-cols-[minmax(0,1fr)_153px_135px_auto] xl:py-0 border-b border-line last:border-0">
                <div className="pr-3"><ProductName product={l.product} /></div>
                <div className="order-1 mt-1.5 space-y-1 text-xs xl:order-none xl:mt-0 text-muted">{info(l)}</div>
                <NumberStepper label={l.product.name} value={l.quantity} max={max?.(l.product.variantId)}
                  onChange={(quantity) => onChange(lines.map((x) => (x === l ? { ...x, quantity } : x)))} />
                <button type="button" aria-label={t('removeItem', { name: l.product.name })} className="ml-3.5 text-muted" onClick={() => onChange(lines.filter((x) => x !== l))}>{t('remove')}</button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

/** "Pieces 24" above the main button. */
export function Pieces({ lines }: { lines: PickedLine[] }) {
  const t = useTranslations('stock');
  return (
    <>
      <hr className="mt-[22px] border-line" />
      <p className="mt-[21px] flex items-center justify-between font-bold">{t('pieces')}<output className="text-total">{countPieces(lines)}</output></p>
    </>
  );
}
export const countPieces = (lines: PickedLine[]) => lines.reduce((n, l) => n + l.quantity, 0);
export const toLines = (lines: PickedLine[]) => lines.map((l) => ({ variantId: l.product.variantId, quantity: l.quantity }));

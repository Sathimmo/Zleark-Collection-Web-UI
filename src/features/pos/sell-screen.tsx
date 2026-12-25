'use client';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useEffect, useMemo, useState } from 'react';
import { scanAction, searchAction } from '@/actions/pos.action';
import { ProductImage } from '@/components/product-image';
import { ScanBar } from '@/components/scan-bar';
import { Chips } from '@/components/ui/chips';
import { EmptyState, ErrorText } from '@/components/ui/states';
import { useErrorText } from '@/hooks/use-error-text';
import { formatMoney } from '@/lib/money';
import { unwrap } from '@/lib/result';
import { sizeOf, variantDetails } from '@/lib/variant';
import { TicketPanel } from './ticket-panel';
import { useTicket } from './ticket-provider';
import type { SellItem } from './types';

export function SellScreen({ items, categories }: { items: SellItem[]; categories: { id: string; name: string }[] }) {
  const t = useTranslations('sell');
  const errorText = useErrorText();
  const { dispatch } = useTicket();
  const [text, setText] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [message, setMessage] = useState<string | null>(null);
  const byId = useMemo(() => new Map(items.map((i) => [i.variantId, i])), [items]);

  useEffect(() => {
    const timer = setTimeout(() => setQuery(text.trim()), 300);
    return () => clearTimeout(timer);
  }, [text]);
  const search = useQuery({ queryKey: ['pos-search', query], queryFn: async () => unwrap(await searchAction(query)), enabled: query.length > 0 });

  const add = (item: SellItem) => { setMessage(null); dispatch({ type: 'add', item }); };
  async function onEnter(code: string) {
    setMessage(null);
    const found = await scanAction(code);
    if (!found.ok) {
      if (found.code !== 'VARIANT_NOT_FOUND') return setMessage(errorText(found.code));
      return setQuery(code); // not a code, so it is a search text
    }
    setText(''); setQuery('');
    const item = byId.get(found.data);
    if (item) add(item); else setMessage(t('notInList'));
  }

  const shown = (query ? (search.data ?? []).flatMap((id) => byId.get(id) ?? []) : items).filter((i) => category === 'all' || i.categoryId === category);
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[658fr_485fr]">
      <section aria-label={t('products')} className="min-w-0">
        <ScanBar label={t('scan')} value={text} onChange={setText} onEnter={onEnter} status={t('scannerReady')} />
        <ErrorText className="mt-3 px-6">{message ?? (search.error && errorText(search.error))}</ErrorText>
        <Chips className="my-[18px]" label={t('categories')} value={category} onChange={setCategory}
          options={[{ value: 'all', label: t('all') }, ...categories.map((c) => ({ value: c.id, label: c.name }))]} />
        {search.isFetching && query && !search.data ? <p role="status" className="py-10 text-center text-muted">{t('searching')}</p>
          : shown.length === 0 ? <EmptyState title={query ? t('nothingFound') : t('noProducts')} text={query ? t('nothingFoundText') : t('noProductsText')} />
          : <ul className="grid grid-cols-2 gap-3.5 md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
              {shown.map((item) => <li key={item.variantId}><ProductCard item={item} onAdd={() => add(item)} /></li>)}
            </ul>}
      </section>
      <TicketPanel />
    </div>
  );
}

function ProductCard({ item, onAdd }: { item: SellItem; onAdd: () => void }) {
  const t = useTranslations('sell');
  const price = formatMoney(item.price, item.currency);
  const details = variantDetails(item.sku, item.attributes);
  const size = sizeOf(item.attributes);
  return (
    <button type="button" onClick={onAdd} disabled={item.left <= 0} title={details}
      aria-label={t('addItem', { name: item.name, details, price, left: item.left })}
      className="relative flex h-[212.5px] w-full flex-col rounded-card bg-panel px-3.5 pt-3 pb-[17px] text-left text-sm disabled:opacity-50">
      {size && <span className="absolute top-3 right-3.5 font-bold">{size}</span>}
      <ProductImage imageId={item.imageId} className="mx-auto mt-2 size-[92px]" />
      <span className="mt-[18px] line-clamp-2 leading-[1.3] font-bold">{item.name}</span>
      <span className="mt-auto flex justify-between"><span className="font-bold">{price}</span><span className="text-muted">{t('left', { count: Math.max(item.left, 0) })}</span></span>
    </button>
  );
}

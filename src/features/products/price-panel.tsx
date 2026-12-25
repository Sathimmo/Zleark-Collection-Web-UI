'use client';
import { useTranslations } from 'next-intl';
import { useState, useTransition } from 'react';
import { setPriceAction } from '@/actions/admin.action';
import { ProductImage } from '@/components/product-image';
import { Button } from '@/components/ui/button';
import { ErrorText } from '@/components/ui/states';
import { useErrorText } from '@/hooks/use-error-text';
import { formatKhr, formatMoney } from '@/lib/money';
import { MoneyField } from './money-field';
import { keep, lowest, parsePrice } from './price';
import type { PriceRule, ProductRow } from './types';

export function PricePanel({ product: p, rule, khrPerUsd }: { product: ProductRow; rule: PriceRule | null; khrPerUsd: number | null }) {
  const t = useTranslations('products');
  const errorText = useErrorText();
  const [text, setText] = useState(p.price != null ? String(p.price) : '');
  const [busy, start] = useTransition();
  const [state, setState] = useState<{ saved?: boolean; error?: string }>({});
  const price = parsePrice(text);
  const kept = price && p.cost != null ? keep(price, p.cost) : null;
  const change = (value: string) => { setText(value); setState({}); };
  const save = () => start(async () => {
    if (!price) return setState({ error: t('needPrice') });
    const done = await setPriceAction(p.variantIds, price);
    setState(done.ok ? { saved: true } : { error: errorText(done.code) });
  });
  const rows = [
    [t('riel'), price && khrPerUsd ? formatKhr(Math.round((price * khrPerUsd) / 100) * 100) : '–'],
    ...(p.cost != null ? [[t('keep'), kept ? `${formatMoney(kept.amount, 'USD')} (${kept.percent}%)` : '–']] : []),
    ...(p.cost != null && rule ? [[t('lowest'), formatMoney(lowest(p.cost, rule.minMargin), 'USD')]] : []),
  ];
  return (
    <form aria-labelledby="price-of" onSubmit={(e) => { e.preventDefault(); save(); }} className="rounded-panel bg-panel px-5 pt-10 pb-7 lg:px-7 xl:pb-[71px]">
      <ProductImage imageId={p.imageId} className="mx-auto h-[124px] w-[124px]" />
      <h2 id="price-of" className="mt-[37px] font-display text-heading font-bold">{p.name}</h2>
      <p className="mt-1 text-xs text-muted">{p.sku}</p>
      <MoneyField className="mt-[22px]" big label={t('priceUsd')} value={text} onChange={change} />
      <dl className="mt-[22.500px] space-y-[14.500px]">{rows.map(([name, value]) => <div key={name} className="flex justify-between gap-4"><dt className="text-muted">{name}</dt><dd>{value}</dd></div>)}</dl>
      {p.suggested != null && (
        <div className="mt-[22px] flex items-center justify-between gap-4 rounded-[20px] bg-white px-[18px] py-[18px]">
          <div><p className="font-bold">{t('suggested', { price: formatMoney(p.suggested, 'USD') })}</p><p className="mt-[3px] text-xs text-muted">{rule?.markup != null ? t('costPlus', { percent: rule.markup }) : t('fromCost')}</p></div>
          <Button size="xs" variant="outline" onClick={() => change(String(p.suggested))}>{t('useIt')}</Button>
        </div>
      )}
      <Button type="submit" size="md" className="mt-[21px]" disabled={busy}>{t('save')}</Button>
      <p role="status" className="text-sm text-good [&:not(:empty)]:mt-3">{state.saved ? t('saved') : ''}</p>
      <ErrorText className="mt-3">{state.error}</ErrorText>
    </form>
  );
}

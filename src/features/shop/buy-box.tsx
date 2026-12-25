'use client';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { CartAddIcon } from '@/components/icons';
import { buttonVariants } from '@/components/ui/button';
import { SWATCHES } from '@/constants/shop';
import { formatKhr, formatMoney } from '@/lib/money';
import { cn } from '@/lib/utils';
import { capital, sortSizes } from '@/lib/variant';
import { AddButton } from './add-button';
import type { DetailVariant, ProductDetail } from './types';

export function BuyBox({ product: p }: { product: ProductDetail }) {
  const t = useTranslations('shop');
  const free = (v: DetailVariant) => v.available ?? p.inStock;
  const [chosen, setChosen] = useState(() => p.variants.find(free) ?? p.variants[0]);
  const colours = [...new Set(p.variants.flatMap((v) => v.colour ?? []))];
  const ofColour = p.variants.filter((v) => v.colour === chosen?.colour);
  const sizes = sortSizes(ofColour.flatMap((v) => v.size ?? []));
  const pickColour = (colour: string) => {
    const same = p.variants.filter((v) => v.colour === colour);
    setChosen(same.find((v) => v.size === chosen?.size && free(v)) ?? same.find(free) ?? same[0]);
  };
  if (!chosen) return <p className="mt-6 text-muted">{t('notForSale')}</p>;
  const canBuy = free(chosen);
  const rows = [
    [t('inStore'), canBuy ? t('inStockToday') : t('soldOut'), canBuy ? 'text-good' : 'text-bad'], [t('delivery'), t('feeAtCheckout'), 'text-faint'], [t('payment'), t('payments'), 'text-faint'],
  ] as const;
  return (
    <>
      <p aria-live="polite" className="mt-[22px] flex items-baseline gap-3"><span className="text-[34px] leading-[1.22] font-semibold tracking-[-0.03em]">{formatMoney(chosen.price, chosen.currency)}</span>{chosen.khr != null && <span className="text-faint">{formatKhr(chosen.khr)}</span>}</p>
      {colours.length > 0 && (
        <fieldset className="mt-7">
          <legend className="text-sm font-semibold">{t('colour')}</legend>
          <div className="mt-3.5 flex flex-wrap gap-3">
            {colours.map((c) => (
              <button key={c} type="button" aria-pressed={c === chosen.colour} onClick={() => pickColour(c)}
                className={cn('flex h-[53px] items-center gap-2.5 rounded-full pr-[22px] pl-2.5 text-xs font-medium ring-inset', c === chosen.colour ? 'ring-2 ring-ink' : 'ring-1 ring-line')}>
                <span aria-hidden className={cn('size-8 rounded-full', c === 'white' && 'ring-1 ring-line')} style={{ background: SWATCHES[c.toLowerCase()] ?? '#c9c9cc' }} />{capital(c)}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      {sizes.length > 0 && (
        <fieldset className="mt-8">
          <legend className="float-left text-sm font-semibold">{t('size')}</legend><p className="text-right text-xs text-faint">{t('sizeGuide')}</p>
          <div className="mt-3.5 grid grid-cols-4 gap-2.5 sm:grid-cols-5">
            {sizes.map((s) => {
              const v = ofColour.find((x) => x.size === s)!;
              return (
                <button key={s} type="button" aria-pressed={v === chosen} disabled={!free(v)} aria-label={free(v) ? undefined : t('sizeSoldOut', { size: s })} onClick={() => setChosen(v)}
                  className={cn('h-13 rounded-full text-sm font-semibold', !free(v) ? 'bg-panel text-faint line-through' : v === chosen ? 'bg-ink text-white' : 'ring-[1.2px] ring-ink ring-inset')}>{s}</button>
              );
            })}
          </div>
        </fieldset>
      )}
      <div className="mt-[30px] flex flex-wrap gap-3">
        <AddButton variantIds={[chosen.variantId]} to="/checkout" disabled={!canBuy} className={cn(buttonVariants({ size: 'shopWide' }), 'w-auto min-w-40 flex-1')}>{t('buyNow')}</AddButton>
        <AddButton variantIds={[chosen.variantId]} disabled={!canBuy} className={cn(buttonVariants({ size: 'shopWide', variant: 'soft' }), 'w-auto gap-3 px-[25px] max-sm:flex-1')}><CartAddIcon />{t('addToCart')}</AddButton>
      </div>
      <dl className="mt-[30px] space-y-[17px] rounded-card bg-panel px-6 py-[23px] text-xs font-medium">
        {rows.map(([name, value, color]) => <div key={name} className="flex justify-between gap-4"><dt>{name}</dt><dd className={cn('text-right', color)}>{value}</dd></div>)}
      </dl>
    </>
  );
}

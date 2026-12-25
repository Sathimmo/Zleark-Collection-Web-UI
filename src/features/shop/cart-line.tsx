'use client';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useState, useTransition } from 'react';
import { removeFromCartAction, saveAction, setQuantityAction } from '@/actions/shop.action';
import { HeartIcon, TrashIcon } from '@/components/icons';
import { ProductImage } from '@/components/product-image';
import { ErrorText } from '@/components/ui/states';
import { Stepper } from '@/components/ui/stepper';
import { useErrorText } from '@/hooks/use-error-text';
import { formatMoney } from '@/lib/money';
import type { Result } from '@/lib/result';
import { cn } from '@/lib/utils';
import type { CartLine as Line } from './types';

export function CartLine({ line: l }: { line: Line }) {
  const t = useTranslations('cart');
  const errorText = useErrorText();
  const [busy, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const run = (action: () => Promise<Result<void>>) => start(async () => { const done = await action(); setError(done.ok ? null : errorText(done.code)); });
  const round = 'flex size-11 items-center justify-center rounded-full bg-white [&_svg]:size-[18px]';
  return (
    <li className={cn('flex gap-3 rounded-[30px] bg-panel p-4 md:gap-6 md:p-5 md:pr-[33px]', busy && 'opacity-60')}>
      <Link href={`/products/${l.slug}`} tabIndex={-1} aria-hidden className="flex size-16 shrink-0 items-center justify-center rounded-[22px] bg-white md:size-[150px]"><ProductImage imageId={l.imageId} className="size-[70%]" /></Link>
      <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <h2 className="font-display text-[20px] leading-[1.2] font-extrabold tracking-[-0.02em] md:text-section"><Link href={`/products/${l.slug}`}>{l.name}</Link></h2>
          <p className="mt-1.5 text-sm text-faint">{l.details}</p>
          {l.problem && <p className="mt-1.5 text-xs text-bad">{t(l.problem)}</p>}
          <div className="mt-4 flex flex-wrap gap-2.5 md:mt-5">
            <Stepper className="w-[122px]" label={l.name} value={l.quantity} max={999} disabled={busy} onChange={(n) => run(() => setQuantityAction(l.variantId, n))} />
            <button type="button" disabled={busy} aria-pressed={l.saved} aria-label={t(l.saved ? 'unsave' : 'save', { name: l.name })} onClick={() => run(() => saveAction(l.variantId, !l.saved))} className={round}><HeartIcon filled={l.saved} /></button>
            <button type="button" disabled={busy} aria-label={t('remove', { name: l.name })} onClick={() => run(() => removeFromCartAction(l.variantId))} className={round}><TrashIcon /></button>
          </div>
          <ErrorText className="mt-2">{error}</ErrorText>
        </div>
        <p className="text-[24px] font-semibold tracking-[-0.02em] md:text-[34px]">{l.lineTotal != null ? formatMoney(l.lineTotal, l.currency) : '–'}</p>
      </div>
    </li>
  );
}

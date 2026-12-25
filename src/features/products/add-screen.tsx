'use client';
import { useTranslations } from 'next-intl';
import { QRCodeSVG } from 'qrcode.react';
import { useEffect, useRef, useState, useTransition } from 'react';
import { createPortal } from 'react-dom';
import { addProductAction, uploadPictureAction } from '@/actions/admin.action';
import { Button } from '@/components/ui/button';
import { Chips } from '@/components/ui/chips';
import { Field } from '@/components/ui/field';
import { ErrorText } from '@/components/ui/states';
import { Stepper } from '@/components/ui/stepper';
import { useErrorText } from '@/hooks/use-error-text';
import { formatKhr, formatMoney } from '@/lib/money';
import { unwrap } from '@/lib/result';
import { cn } from '@/lib/utils';
import { MoneyField } from './money-field';
import { parsePrice } from './price';
import type { Category } from './types';

const MAX_PHOTO = 8 * 1024 * 1024;

export function AddScreen({ categories, khrPerUsd }: { categories: Category[]; khrPerUsd: number | null }) {
  const t = useTranslations('products');
  const errorText = useErrorText();
  const [name, setName] = useState('');
  const [categoryId, setCategory] = useState(categories[0]!.id);
  const [cost, setCost] = useState('');
  const [price, setPrice] = useState('');
  const [pieces, setPieces] = useState<Record<string, number>>({});
  const [photo, setPhoto] = useState<{ file: File; url: string } | null>(null);
  const [tried, setTried] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, start] = useTransition();
  const picker = useRef<HTMLInputElement>(null);
  // Kept for a second try: the same photo is not sent again and the same product is not made again.
  const uploaded = useRef<{ file: File; id: string } | null>(null);
  const attempt = useRef({ content: '', key: '' });
  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo.url); }, [photo]);

  const category = categories.find((c) => c.id === categoryId)!;
  const sizes = category.sizes.map((size) => ({ size, sku: `${category.sku}-${size}`, pieces: pieces[size] ?? 0 }));
  const all = sizes.reduce((sum, s) => sum + s.pieces, 0);
  const usd = parsePrice(price), costUsd = parsePrice(cost);
  const problems = { name: !name.trim() ? t('needName') : undefined, cost: !costUsd ? t('needCost') : undefined, price: !usd ? t('needPrice') : undefined };
  const riel = usd && khrPerUsd ? formatKhr(Math.round((usd * khrPerUsd) / 100) * 100) : null;

  const choose = (file?: File) => {
    if (!file) return;
    const bad = !['image/jpeg', 'image/png'].includes(file.type) ? 'UNSUPPORTED_FILE' : file.size > MAX_PHOTO ? 'FILE_TOO_LARGE' : null;
    setError(bad && errorText(bad));
    if (!bad) setPhoto({ file, url: URL.createObjectURL(file) });
  };
  const save = () => {
    setTried(true); setError(null);
    if (!usd || !costUsd || problems.name) return;
    start(async () => {
      try {
        if (photo && uploaded.current?.file !== photo.file) {
          const form = new FormData();
          form.set('file', photo.file);
          uploaded.current = { file: photo.file, id: unwrap(await uploadPictureAction(form)) };
        }
        const product = { name: name.trim(), categoryId, imageId: photo ? uploaded.current!.id : null, cost: costUsd, price: usd, sizes };
        const content = JSON.stringify(product);
        if (attempt.current.content !== content) attempt.current = { content, key: crypto.randomUUID() };
        unwrap(await addProductAction(attempt.current.key, product));
        setSaved(true);
      } catch (e) { setError(errorText(e)); }
    });
  };
  const label = (sku: string, size: number, className?: string) => (
    <div className={cn('flex flex-col items-center rounded-[28px] border border-line bg-white text-center', className)}>
      <p className="font-display text-[20px] leading-[1.2] font-bold">{t('brand')}</p>
      <QRCodeSVG value={sku} size={size} marginSize={0} fgColor="#1c1c1c" title={t('qrOf', { sku })} className="mt-[18px]" />
      <p className="mt-[17px] font-bold">{name.trim() || t('name')}</p><p className="mt-[5px] text-xs text-muted">{sku}</p>
      <p className="mt-2.5 text-total leading-[1.2] font-bold tracking-[-0.02em]">{usd ? formatMoney(usd, 'USD') : '$'}</p>
      {riel && <p className="mt-1 text-xs text-muted">{riel}</p>}
    </div>
  );
  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); if (!saved) save(); }} className="grid items-start gap-6 xl:grid-cols-[minmax(0,686fr)_minmax(0,457fr)]">
      <fieldset disabled={busy || saved} className="min-w-0 rounded-panel bg-panel p-5 lg:p-7">
        <legend className="sr-only">{t('addTitle')}</legend>
        <div className="flex items-center gap-6">
          <div className="flex size-[168px] shrink-0 items-center justify-center rounded-[28px] bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element -- a file that is still on this computer */}
            {photo && <img src={photo.url} alt={t('photo')} className="size-[107px] object-contain" />}
          </div>
          <div>
            <p className="font-bold">{t('photo')}</p><p className="mt-1.5 text-xs text-muted">{t('photoText')}</p>
            <Button size="sm" variant="outline" className="mt-[17px]" onClick={() => picker.current?.click()}>{t('upload')}</Button>
            <input ref={picker} type="file" accept="image/jpeg,image/png" aria-label={t('upload')} tabIndex={-1} className="hidden" onChange={(e) => { choose(e.target.files?.[0]); e.target.value = ''; }} />
          </div>
        </div>
        <Field on="panel" className="mt-[26px] [&_div:has(>input)]:h-15 [&_div:has(>input)]:rounded-[20px] [&_input]:font-bold" label={t('name')} maxLength={200} value={name} onChange={(e) => setName(e.target.value)} error={tried ? problems.name : undefined} />
        <p className="mt-[26px] mb-2.5 text-xs">{t('category')}</p>
        <Chips on="panel" label={t('category')} pill="h-12" value={categoryId} onChange={setCategory} options={categories.map((c) => ({ value: c.id, label: c.name }))} />
        <div className="mt-[26px] grid grid-cols-2 gap-4">
          <MoneyField label={t('cost')} value={cost} onChange={setCost} error={tried ? problems.cost : undefined} />
          <MoneyField label={t('sellingPrice')} value={price} onChange={setPrice} error={tried ? problems.price : undefined} />
        </div>
        <p className="mt-[26px] mb-2.5 text-xs">{t('sizes')}</p>
        <ul className="grid grid-cols-3 gap-2.5 md:grid-cols-5">
          {sizes.map((s) => (
            <li key={s.size} className="flex h-[83px] flex-col items-center rounded-[20px] bg-white pt-3.5">
              <p className="text-xs text-muted">{s.size}</p>
              <Stepper className="w-24" label={s.size} min={0} max={9_999} value={s.pieces} disabled={busy || saved} onChange={(n) => setPieces({ ...pieces, [s.size]: n })} />
            </li>
          ))}
        </ul>
      </fieldset>
      <section aria-labelledby="price-qr" className="rounded-panel bg-panel px-5 pt-[26px] pb-7 lg:px-7 xl:pb-[74px]">
        <h2 id="price-qr" className="font-display text-heading font-bold">{t('qr')}</h2>
        <p className="mt-2 text-xs text-muted">{t('qrText')}</p>
        {label((sizes.find((s) => s.pieces > 0) ?? sizes[0]!).sku, 184, 'mx-auto mt-[22px] w-full max-w-[300px] px-4 pt-6 pb-[27px]')}
        <div className="mt-5 mb-5 flex items-center justify-between gap-4">
          <div><p className="font-bold">{t('labels', { count: all })}</p><p className="mt-1 text-xs text-muted">{saved ? t('labelsText') : t('labelsLater')}</p></div>
          <Button size="sm" variant="outline" disabled={!saved || !all} onClick={() => window.print()}>{t('print')}</Button>
        </div>
        <Button type="submit" size="md" disabled={busy || saved}>{t('saveProduct')}</Button>
        <p role="status" className="text-sm text-good [&:not(:empty)]:mt-3">{saved ? t('productSaved') : ''}</p>
        <ErrorText className="mt-3">{error}</ErrorText>
      </section>
      {saved && createPortal(<div className="print-only">{sizes.flatMap((s) => Array.from({ length: s.pieces }, (_, i) => <div key={`${s.sku}-${i}`}>{label(s.sku, 120, 'px-3 py-3')}</div>))}</div>, document.body)}
    </form>
  );
}

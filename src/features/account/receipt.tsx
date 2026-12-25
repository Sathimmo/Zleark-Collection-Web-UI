'use client';
import { toCanvas } from 'html-to-image';
import { useTranslations } from 'next-intl';
import { useRef, useState, useTransition } from 'react';
import { DownloadIcon, ImageIcon, PrintIcon } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { ErrorText } from '@/components/ui/states';
import { SHOP } from '@/constants/shop';
import type { CustomerOrder } from '@/features/checkout/types';
import { formatDayTime } from '@/lib/date';
import { pdfOfJpeg, saveFile } from '@/lib/download';
import { formatKhr, formatMoney } from '@/lib/money';
import { cn } from '@/lib/utils';

export function Receipt({ order: o }: { order: CustomerOrder }) {
  const t = useTranslations('receipt');
  const paper = useRef<HTMLDivElement>(null);
  const [busy, start] = useTransition();
  const [failed, setFailed] = useState(false);
  const { totals } = o;
  const money = (n: number) => formatMoney(n, totals.currency);
  const draw = (as: (canvas: HTMLCanvasElement) => Promise<void>) => start(async () => {
    setFailed(false);
    try { await as(await toCanvas(paper.current!, { pixelRatio: 3, backgroundColor: '#ffffff', style: { borderRadius: '0', margin: '0' } })); } catch { setFailed(true); }
  });
  const image = () => draw(async (canvas) => saveFile(canvas.toDataURL('image/png'), `zleerk-${o.number}.png`));
  const pdf = () => draw(async (canvas) => {
    const jpeg = await new Promise<Blob>((done, fail) => canvas.toBlob((b) => (b ? done(b) : fail(new Error('no picture'))), 'image/jpeg', 0.95));
    const url = URL.createObjectURL(pdfOfJpeg(new Uint8Array(await jpeg.arrayBuffer()), canvas.width, canvas.height));
    saveFile(url, `zleerk-${o.number}.pdf`);
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  });
  const row = 'flex justify-between gap-4 leading-[1.22]', part = 'mt-6 space-y-[12.5px] border-t border-line pt-[25px]';
  return (
    <div className="grid items-center gap-10 lg:grid-cols-[800fr_519fr] lg:gap-12 print:block">
      <div className="flex justify-center rounded-panel bg-panel px-3 py-8 lg:py-[87px] print:bg-white print:p-0">
        <div ref={paper} className="w-full max-w-[520px] rounded-card bg-white p-6 sm:p-9 sm:pt-[34px]">
          <div className="flex items-center justify-between"><p className="font-display text-[26px] leading-7 font-bold">{t('brand')}</p><p className="font-bold text-good">{t('paid')}</p></div>
          <p className="mt-[25px] text-sm leading-[21px] text-muted">{SHOP.receiptAddress}<br />{SHOP.phone}</p>
          <dl className={part}>
            <div className={row}><dt className="text-muted">{t('order')}</dt><dd>{o.number}</dd></div>
            <div className={row}><dt className="text-muted">{t('date')}</dt><dd>{formatDayTime(o.paidAt ?? o.createdAt)}</dd></div>
            <div className={row}><dt className="text-muted">{t('paidWith')}</dt><dd>{t(`methods.${o.method as 'KHQR'}`)}</dd></div>
          </dl>
          <ul className={cn(part, 'space-y-[27px]')}>
            {o.lines.map((l) => (
              <li key={l.variantId} className={row}><div><p className="font-bold">{l.name}</p><p className="mt-1 text-sm leading-[17px] text-muted">{[l.details, t('pieces', { count: l.quantity })].filter(Boolean).join(', ')}</p></div><p className="font-bold">{money(l.lineTotal)}</p></li>
            ))}
          </ul>
          <dl className={part}>
            <div className={row}><dt className="text-muted">{t('items')}</dt><dd>{money(totals.subtotal)}</dd></div>
            {totals.discount > 0 && <div className={row}><dt className="text-muted">{t('discount')}</dt><dd>{money(-totals.discount)}</dd></div>}
            {o.delivery && <div className={row}><dt className="text-muted">{t('delivery')}</dt><dd>{money(totals.delivery)}</dd></div>}
            <div className={cn(row, 'items-center pt-2')}><dt className="font-bold">{t('total')}</dt><dd className="text-right"><span className="block text-[36px] leading-[1.22] font-bold tracking-[-0.03em]">{money(totals.total)}</span>{totals.khr != null && <span className="text-sm leading-[17px] text-muted">{formatKhr(totals.khr)}</span>}</dd></div>
          </dl>
          <p className="mt-[26px] text-sm leading-[17px] text-muted">{t('thanks')}</p>
        </div>
      </div>
      <div className="print:hidden">
        <h1 className="font-display text-[40px] leading-[1.2] font-bold lg:text-[56px]">{t('title')}</h1>
        <p className="mt-3 leading-normal text-muted">{t('text')}</p>
        <div className="mt-8 space-y-3">
          <Button size="md" disabled={busy} onClick={pdf}><DownloadIcon className="size-[18px]" />{t('pdf')}</Button>
          <Button size="md" variant="outline" disabled={busy} onClick={image}><ImageIcon className="size-[18px]" />{t('image')}</Button>
          <Button size="md" variant="outline" onClick={() => window.print()}><PrintIcon className="size-[18px]" />{t('print')}</Button>
        </div>
        {failed && <ErrorText className="mt-4">{t('failed')}</ErrorText>}
      </div>
    </div>
  );
}

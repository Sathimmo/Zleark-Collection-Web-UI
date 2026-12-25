'use client';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Chips } from '@/components/ui/chips';
import { EmptyState } from '@/components/ui/states';
import { cn } from '@/lib/utils';
import type { StockRow } from './types';

const STATUS = { good: ['statusGood', 'text-good'], low: ['statusLow', 'text-low'], soldOut: ['statusSoldOut', 'text-bad'] } as const;

export function StockScreen({ rows, first = 'all' }: { rows: StockRow[]; first?: 'all' | 'low' }) {
  const t = useTranslations('stock');
  const [show, setShow] = useState<'all' | 'low' | 'soldOut'>(first);
  const count = (status: StockRow['status']) => rows.filter((r) => r.status === status).length;
  const shown = show === 'all' ? rows : rows.filter((r) => r.status === show);
  return (
    <>
      <Chips label={t('show')} value={show} onChange={setShow} options={[
        { value: 'all', label: t('all', { count: rows.length }) }, { value: 'low', label: t('low', { count: count('low') }) }, { value: 'soldOut', label: t('soldOut', { count: count('soldOut') }) },
      ]} />
      <div className="mt-7 overflow-x-auto rounded-panel bg-panel px-5 py-[15px] lg:px-7">
        {shown.length === 0 ? <EmptyState title={t(rows.length ? 'noneHere' : 'empty')} text={t(rows.length ? 'noneHereText' : 'emptyText')} /> : (
          <table className="w-full min-w-[460px] table-fixed text-right">
            <thead className="text-xs text-muted">
              <tr className="h-[50px] border-b border-line [&>th]:font-normal">
                <th scope="col" className="w-[32%] text-left lg:w-[35.900%]">{t('product')}</th><th scope="col" className="w-[9%]">{t('SHOP')}</th><th scope="col" className="w-[15%] lg:w-[12.900%]">{t('WAREHOUSE')}</th>
                <th scope="col" className="w-[15.100%]">{t('held')}</th><th scope="col" className="w-[12.100%]">{t('canSell')}</th><th scope="col" className="w-[17%] pl-3 text-left lg:w-[15%] lg:pl-6">{t('status')}</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.variantId} className="h-[74px] border-b border-line last:border-0">
                  <th scope="row" className="pr-3 text-left"><ProductName product={r} /></th>
                  <td>{r.SHOP}</td><td>{r.WAREHOUSE}</td><td>{r.held}</td><td className="font-bold">{r.canSell}</td>
                  <td className={cn('pl-3 text-left lg:pl-6 font-bold', STATUS[r.status][1])}>{t(STATUS[r.status][0])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}

export function ProductName({ product }: { product: { name: string; details: string } }) {
  return <><span className="block font-bold">{product.name}</span><span className="mt-[3px] block text-xs font-normal text-muted">{product.details}</span></>;
}

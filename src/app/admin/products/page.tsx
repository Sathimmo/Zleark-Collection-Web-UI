import type { Metadata } from 'next';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { PageTitle } from '@/components/layout/page-title';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/states';
import { PricePanel } from '@/features/products/price-panel';
import { formatMoney } from '@/lib/money';
import { can } from '@/lib/roles';
import { requireUser } from '@/lib/session';
import { cn } from '@/lib/utils';
import { productRows, ruleOf } from '@/services/products.service';
import { khrPerUsd } from '@/services/shop.service';

export const metadata: Metadata = { title: 'Products and prices' };

export default async function ProductsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser('setPrices');
  const query = await searchParams;
  const [t, rows, rate] = await Promise.all([getTranslations('products'), productRows(), khrPerUsd()]);
  const chosen = rows.find((p) => p.id === query.product) ?? (query.ideas ? rows.find((p) => p.suggested != null) : undefined) ?? rows[0];
  const rule = chosen ? await ruleOf(chosen.variantIds) : null;
  return (
    <>
      <PageTitle title={t('title')} text={t('text')} actions={can(user.role, 'addProducts') && <Button asChild size="action"><Link href="/admin/products/new">{t('add')}</Link></Button>} />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,686fr)_minmax(0,457fr)]">
        <div className="overflow-x-auto rounded-panel bg-panel px-5 py-[15px] lg:px-7">
          {!rows.length ? <EmptyState className="py-16" title={t('empty')} text={t('emptyText')} /> : (
            <table className="w-full xl:table-fixed max-xl:[&_:is(td,th):not(:first-child)]:px-1.5 text-left">
              <thead className="text-xs text-muted">
                <tr className="h-[50px] border-b border-line [&>th]:font-normal">
                  <th scope="col">{t('product')}</th><th scope="col" className="w-[15%] text-right">{t('cost')}</th><th scope="col" className="w-[16%] text-right">{t('price')}</th><th scope="col" className="w-[24%]"><span className="sr-only">{t('edit')}</span></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => (
                  <tr key={p.id} className="h-[74px] border-b border-line last:border-0">
                    <th scope="row" className="pr-3"><span className="block">{p.name}</span><span className="mt-[3px] block text-xs font-normal text-muted">{p.sku}</span></th>
                    <td className="text-right">{p.cost != null ? formatMoney(p.cost, 'USD') : '–'}</td><td className="text-right font-bold">{p.price != null ? formatMoney(p.price, 'USD') : '–'}</td>
                    <td><Link href={`/admin/products?product=${p.id}`} scroll={false} aria-current={p === chosen ? 'true' : undefined} aria-label={p === chosen ? `${t('editing')}, ${p.name}` : t('editItem', { name: p.name })}
                      className={cn('ml-auto flex h-11 w-[94px] xl:mr-3 xl:w-[115px] items-center justify-center rounded-full font-bold', p === chosen ? 'bg-ink text-white' : 'bg-white')}>{p === chosen ? t('editing') : t('edit')}</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        {chosen && <PricePanel key={chosen.id} product={chosen} rule={rule} khrPerUsd={rate} />}
      </div>
    </>
  );
}

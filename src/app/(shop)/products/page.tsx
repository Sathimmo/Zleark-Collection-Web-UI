import type { Metadata } from 'next';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { ShopFooter } from '@/components/layout/shop-footer';
import { EmptyState } from '@/components/ui/states';
import { PRICE_RANGES, SORTS, type SortName } from '@/constants/shop';
import { FilterMenu } from '@/features/shop/filter-menu';
import { Page, ProductGrid, ShopHeading } from '@/features/shop/product-card';
import { SearchBox } from '@/features/shop/search-box';
import { cn } from '@/lib/utils';
import { capital, sortSizes } from '@/lib/variant';
import { catalog, searchProducts } from '@/services/shop.service';

export const metadata: Metadata = { title: 'All products' };
type Params = Record<'category' | 'q' | 'size' | 'colour' | 'price' | 'sort', string | string[] | undefined>;

export default async function ProductsPage({ searchParams }: { searchParams: Promise<Params> }) {
  const raw = await searchParams;
  const get = (name: keyof Params) => (typeof raw[name] === 'string' ? raw[name].slice(0, 100) : '');
  const sort = (get('sort') in SORTS ? get('sort') : 'popular') as SortName;
  const [t, { products, categories }, found] = await Promise.all([getTranslations('shop'), catalog(), searchProducts(get('q'), sort)]);
  const category = categories.find((c) => c.slug === get('category'));
  const range = PRICE_RANGES.find((r) => r.value === get('price'));
  const inCategory = products.filter((p) => !category || p.categoryId === category.id);
  const shown = found.filter((p) => (!category || p.categoryId === category.id) && (!get('size') || p.sizes.includes(get('size')))
    && (!get('colour') || p.colours.includes(get('colour'))) && (!range || (p.price >= range.min && p.price < range.max)));
  const link = (slug: string) => {
    const query = new URLSearchParams(Object.keys(raw).flatMap((k) => (k !== 'category' && k !== 'size' && get(k as keyof Params) ? [[k, get(k as keyof Params)]] : [])));
    if (slug) query.set('category', slug);
    return `/products${query.size ? `?${query}` : ''}`;
  };
  const chip = (on: boolean) => cn('flex h-12 items-center rounded-full px-[22px] text-sm font-semibold', on ? 'bg-ink text-white' : 'bg-panel');
  return (
    <>
      <Page className="pt-6 lg:pt-[31px]">
        <ShopHeading as="h1">{category?.name ?? t('allProducts')}</ShopHeading>
        <div className="mt-7 lg:mt-[29px]"><SearchBox key={get('q') ? 'search' : 'empty'} label={t('searchHint')} value={get('q')} /></div>
        <div className="mt-7 flex flex-wrap justify-between gap-4">
          <nav aria-label={t('categories')}>
            <ul className="flex flex-wrap gap-2">
              <li><Link href={link('')} scroll={false} aria-current={category ? undefined : 'page'} className={chip(!category)}>{t('all', { count: products.length })}</Link></li>
              {categories.map((c) => <li key={c.id}><Link href={link(c.slug)} scroll={false} aria-current={c === category ? 'page' : undefined} className={chip(c === category)}>{c.name}</Link></li>)}
            </ul>
          </nav>
          <div role="group" aria-label={t('filters')} className="flex flex-wrap gap-2">
            <FilterMenu name="size" label={t('size')} value={get('size')} options={sortSizes(inCategory.flatMap((p) => p.sizes)).map((s) => ({ value: s, label: s }))} />
            <FilterMenu name="colour" label={t('colour')} value={get('colour')} options={[...new Set(inCategory.flatMap((p) => p.colours))].sort().map((c) => ({ value: c, label: capital(c) }))} />
            <FilterMenu name="price" label={t('price')} value={get('price')} options={PRICE_RANGES.map((r) => ({ value: r.value, label: r.min === 0 ? t('under', { max: r.max }) : r.max === Infinity ? t('over', { min: r.min }) : t('between', { min: r.min, max: r.max }) }))} />
            <FilterMenu name="sort" label={t('sort')} value={sort} fixed options={(Object.keys(SORTS) as SortName[]).map((s) => ({ value: s, label: t(s) }))} />
          </div>
        </div>
        <div className="mt-9">
          <p role="status" className="sr-only">{t('results', { count: shown.length })}</p>
          {shown.length ? <ProductGrid products={shown} /> : <EmptyState className="py-24" title={t('nothingFound')} text={t('nothingFoundText')} />}
        </div>
      </Page>
      <ShopFooter />
    </>
  );
}

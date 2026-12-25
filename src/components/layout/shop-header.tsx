import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { auth } from '@/auth';
import { BagIcon, PersonIcon, SearchIcon } from '@/components/icons';
import { cartCount } from '@/services/cart.service';
import { catalog } from '@/services/shop.service';

export async function ShopHeader() {
  const [t, session] = await Promise.all([getTranslations('shop'), auth()]);
  // The menu must not take the whole page down when a service is slow to answer.
  const [categories, count] = await Promise.all([
    catalog().then((c) => c.categories, () => []), session?.user ? cartCount().catch(() => 0) : 0,
  ]);
  return (
    <header className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-4 px-4 pt-5 pb-4 lg:h-21 lg:flex-nowrap lg:px-12 lg:py-0">
      <Link href="/" className="font-display text-[28px] font-extrabold tracking-[-0.03em]">{t('brand')}</Link>
      <nav aria-label={t('categories')} className="order-1 mt-4 w-full overflow-x-auto lg:order-none lg:mt-0 lg:w-auto">
        <ul className="flex gap-6 text-sm font-medium lg:gap-9">
          {categories.map((c) => <li key={c.id}><Link href={`/products?category=${c.slug}`} className="block py-2 whitespace-nowrap">{c.name}</Link></li>)}
        </ul>
      </nav>
      <div className="flex items-center gap-1 lg:gap-0">
        <Link href="/products#search" aria-label={t('search')} className="flex size-11 items-center justify-center rounded-full"><SearchIcon /></Link>
        <Link href="/account" aria-label={t('account')} className="flex size-11 items-center justify-center rounded-full"><PersonIcon /></Link>
        <Link href="/cart" aria-label={t('cartWith', { count })} className="ml-2.5 flex h-11 items-center gap-2.5 rounded-full bg-ink px-[17px] text-sm font-semibold text-white"><BagIcon />{count}</Link>
      </div>
    </header>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { ShopFooter } from '@/components/layout/shop-footer';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/states';
import { CartLine } from '@/features/shop/cart-line';
import { Page, ProductGrid, ShopHeading } from '@/features/shop/product-card';
import { formatKhr, formatMoney } from '@/lib/money';
import { requireUser } from '@/lib/session';
import { getCart } from '@/services/cart.service';
import { catalog } from '@/services/shop.service';

export const metadata: Metadata = { title: 'Your cart' };

export default async function CartPage() {
  await requireUser();
  const [t, cart, { products }] = await Promise.all([getTranslations('cart'), getCart(), catalog()]);
  const inCart = new Set(cart.lines.map((l) => l.slug));
  const more = products.filter((p) => p.inStock && !inCart.has(p.slug)).slice(0, 4);
  const canBuy = cart.lines.length > 0 && cart.lines.every((l) => !l.problem) && cart.subtotal != null;
  const total = cart.subtotal != null ? formatMoney(cart.subtotal, cart.currency) : '–';
  return (
    <>
      <Page className="pt-6 lg:pt-[31px]">
        <div className="grid items-start gap-8 lg:grid-cols-[884fr_420fr] lg:gap-10">
          <div>
            <div className="flex items-baseline gap-4"><ShopHeading as="h1">{t('title')}</ShopHeading><p className="text-faint">{t('items', { count: cart.count })}</p></div>
            {cart.lines.length ? <ul className="mt-7 space-y-4 lg:mt-[29px]">{cart.lines.map((l) => <CartLine key={l.variantId} line={l} />)}</ul>
              : <div className="mt-7 rounded-[30px] bg-panel lg:mt-[29px]"><EmptyState className="py-16" title={t('empty')} text={t('emptyText')} /></div>}
          </div>
          <section aria-label={t('summary')} className="rounded-panel bg-panel p-6 lg:p-8">
            <h2 className="font-display text-section font-extrabold">{t('summary')}</h2>
            <dl className="mt-6 space-y-4">
              <div className="flex justify-between"><dt className="text-faint">{t('items', { count: cart.count })}</dt><dd>{total}</dd></div>
              <div className="flex justify-between"><dt className="text-faint">{t('delivery')}</dt><dd>{t('atCheckout')}</dd></div>
              <div className="flex items-center justify-between pt-3">
                <dt className="text-sm font-semibold">{t('total')}</dt>
                <dd className="text-right"><span className="block text-[34px] leading-[1.22] font-semibold tracking-[-0.03em]">{total}</span>{cart.khr != null && <span className="text-xs text-faint">{formatKhr(cart.khr)}</span>}</dd>
              </div>
            </dl>
            {canBuy ? <Button asChild size="shopWide" className="mt-6"><Link href="/checkout">{t('checkout')}</Link></Button> : <Button size="shopWide" className="mt-6" disabled>{t('checkout')}</Button>}
            <Button asChild size="shopWide" variant="outline" className="mt-2.5"><Link href="/products">{t('keepShopping')}</Link></Button>
          </section>
        </div>
        {more.length > 0 && <section className="mt-16 lg:mt-[87px]"><ShopHeading className="mb-8">{t('alsoLike')}</ShopHeading><ProductGrid products={more} /></section>}
      </Page>
      <ShopFooter />
    </>
  );
}

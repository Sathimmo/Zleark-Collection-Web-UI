import Image from 'next/image';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { ShopFooter } from '@/components/layout/shop-footer';
import { ProductImage } from '@/components/product-image';
import { Button } from '@/components/ui/button';
import { LOOK } from '@/constants/shop';
import { AddButton } from '@/features/shop/add-button';
import { Page, ProductGrid, ShopHeading } from '@/features/shop/product-card';
import { buttonVariants } from '@/components/ui/button';
import { formatKhr, formatMoney } from '@/lib/money';
import { catalog, inRiel, searchProducts } from '@/services/shop.service';

export default async function LandingPage() {
  const [t, { products, categories, khrPerUsd }, popular] = await Promise.all([getTranslations('landing'), catalog(), searchProducts('', 'popular')]);
  const look = LOOK.flatMap((slug) => products.find((p) => p.slug === slug) ?? []);
  const lookPrice = look.reduce((sum, p) => sum + Math.round(p.price * 100), 0) / 100;
  const lookRiel = inRiel(lookPrice, khrPerUsd);
  const tiles = categories.flatMap((c) => {
    const own = products.filter((p) => p.categoryId === c.id);
    return own.length ? [{ ...c, from: own.reduce((a, b) => (b.price < a.price ? b : a)), imageId: own.find((p) => p.imageId)?.imageId ?? null }] : [];
  });
  return (
    <>
      <div className="mx-auto max-w-[1440px] px-4 lg:px-6">
        <section className="relative flex min-h-[650px] items-start overflow-hidden rounded-panel bg-panel px-6 pt-12 pb-10 lg:h-[640px] lg:min-h-0 lg:items-center lg:px-14 lg:py-0">
          <div className="relative z-10">
            <h1 className="font-display text-[clamp(68px,19vw,152px)] leading-[0.91] font-extrabold tracking-[-0.035em] whitespace-pre-line md:text-[clamp(90px,10.500vw,152px)]">{t('hero')}</h1>
            <p className="mt-[31px] max-w-[260px] leading-normal md:max-w-none">{t('heroText')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="shop"><Link href="/products">{t('shopNow')}</Link></Button>
              <Button asChild size="shop" variant="outline" className="bg-transparent"><a href="#visit">{t('findStore')}</a></Button>
            </div>
          </div>
          <div aria-hidden className="absolute right-4 bottom-4 h-[611px] w-[500px] origin-bottom-right scale-[0.42] md:right-[84px] md:bottom-0 md:scale-[0.6] xl:scale-100">
            <Image src="/images/hero-trousers.svg" alt="" width={170} height={308} priority unoptimized className="absolute top-[83px] left-[324px] rotate-[9deg]" />
            <Image src="/images/hero-jacket.svg" alt="" width={354} height={333} priority unoptimized className="absolute top-[31px] left-[-13px] -rotate-[6deg]" />
            <Image src="/images/hero-sneaker.svg" alt="" width={291} height={160} priority unoptimized className="absolute top-[397px] left-[176px] -rotate-[10deg]" />
          </div>
        </section>
      </div>
      <Page>
        {tiles.length > 0 && (
          <section className="mt-16 lg:mt-[79px]">
            <ShopHeading>{t('byCategory')}</ShopHeading>
            <ul className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 lg:mt-[33px] lg:grid-cols-5 lg:gap-4">
              {tiles.map((c) => (
                <li key={c.id}>
                  <Link href={`/products?category=${c.slug}`} className="flex h-[260px] flex-col rounded-[30px] bg-panel px-[22px] pt-[21px] pb-8 lg:h-[330px]">
                    <span className="font-display text-section font-extrabold">{c.name}</span>
                    <span className="mt-1 text-xs font-medium">{t('from', { price: formatMoney(c.from.price, c.from.currency) })}</span>
                    <ProductImage imageId={c.imageId} className="mx-auto mt-auto size-[130px] lg:size-[164px]" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <section className="mt-16 lg:mt-20">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 lg:mb-[33px]">
            <ShopHeading>{t('popular')}</ShopHeading>
            <Button asChild size="shop" variant="outline"><Link href="/products">{t('viewAll', { count: products.length })}</Link></Button>
          </div>
          <ProductGrid products={popular.slice(0, 4)} />
        </section>
        {look.length === LOOK.length && (
          <section className="mt-20 grid items-start gap-8 lg:mt-[119px] lg:-mb-2.5 lg:grid-cols-[368px_1fr] lg:gap-10">
            <div className="lg:-mt-4">
              <ShopHeading className="whitespace-pre-line">{t('look')}</ShopHeading>
              <p className="mt-[19px] max-w-[340px] leading-[1.62]">{t('lookText')}</p>
              <p className="mt-[18px] flex items-baseline gap-3.5"><span className="text-[32px] leading-[1.22] font-semibold tracking-[-0.01em]">{formatMoney(lookPrice, 'USD')}</span>{lookRiel != null && <span className="text-xs">{formatKhr(lookRiel)}</span>}</p>
              {look.every((p) => p.onlyVariantId)
                ? <AddButton variantIds={look.map((p) => p.onlyVariantId!)} to="/cart" disabled={look.some((p) => !p.inStock)} className={buttonVariants({ size: 'shop', className: 'mt-[18px]' })}>{t('addAll')}</AddButton>
                : <Button asChild size="shop" className="mt-[18px]"><Link href={`/products/${look.find((p) => !p.onlyVariantId)!.slug}`}>{t('addAll')}</Link></Button>}
            </div>
            <ul className="grid grid-cols-3 gap-3 lg:gap-4">
              {look.map((p) => (
                <li key={p.id}>
                  <Link href={`/products/${p.slug}`} className="flex h-full flex-col items-center rounded-[30px] bg-panel px-2 pt-6 pb-6 text-center font-semibold lg:h-[286px] lg:pt-9">
                    <ProductImage imageId={p.imageId} className="size-[70px] md:size-[148px]" />
                    <span className="mt-4 text-xs md:mt-[25px] md:text-[17px]">{p.name}</span><span className="mt-2 text-sm lg:mt-3.5">{formatMoney(p.price, p.currency)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </Page>
      <ShopFooter />
    </>
  );
}

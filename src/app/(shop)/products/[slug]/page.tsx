import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { auth } from '@/auth';
import { ShopFooter } from '@/components/layout/shop-footer';
import { BuyBox } from '@/features/shop/buy-box';
import { Gallery } from '@/features/shop/gallery';
import { Page, ProductGrid, ShopHeading } from '@/features/shop/product-card';
import { catalog, productDetail } from '@/services/shop.service';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: (await catalog().catch(() => null))?.products.find((p) => p.slug === slug)?.name };
}

export default async function ProductPage({ params }: Props) {
  const [{ slug }, session, t] = await Promise.all([params, auth(), getTranslations('shop')]);
  const [product, { products }] = await Promise.all([productDetail(slug, !!session?.user), catalog()]);
  if (!product) notFound();
  // "Wear it with": something from the other categories, one of each first.
  const others = products.filter((p) => p.inStock && p.categoryId !== products.find((x) => x.id === product.id)?.categoryId);
  const firsts = others.filter((p, i) => others.findIndex((x) => x.categoryId === p.categoryId) === i);
  const wearWith = [...firsts, ...others.filter((p) => !firsts.includes(p))].slice(0, 4);
  return (
    <>
      <Page>
        <nav aria-label={t('breadcrumb')} className="pt-2.5 text-xs text-faint">
          <ol className="flex flex-wrap gap-x-1.5 [&>li+li]:before:mr-1.5 [&>li+li]:before:content-['/']">
            <li><Link href="/">{t('home')}</Link></li><li><Link href={`/products?category=${product.category.slug}`}>{product.category.name}</Link></li><li aria-current="page">{product.name}</li>
          </ol>
        </nav>
        <div className="mt-[21px] grid gap-8 lg:grid-cols-[740fr_540fr] lg:gap-16">
          <Gallery name={product.name} imageIds={product.imageIds} />
          <div className="lg:pt-[11px]">
            <ShopHeading as="h1">{product.name}</ShopHeading>
            {product.description && <p className="mt-[15px] leading-normal text-faint">{product.description}</p>}
            <BuyBox key={product.id} product={product} />
          </div>
        </div>
        {wearWith.length > 0 && <section className="mt-16 lg:mt-22"><ShopHeading className="mb-8">{t('wearWith')}</ShopHeading><ProductGrid products={wearWith} /></section>}
      </Page>
      <ShopFooter />
    </>
  );
}

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { CartAddIcon } from '@/components/icons';
import { ProductImage } from '@/components/product-image';
import { buttonVariants } from '@/components/ui/button';
import { formatKhr, formatMoney } from '@/lib/money';
import { cn } from '@/lib/utils';
import { AddButton } from './add-button';
import type { ShopProduct } from './types';

export function ProductCard({ product: p }: { product: ShopProduct }) {
  const t = useTranslations('shop');
  const href = `/products/${p.slug}`;
  const round = 'flex size-13 shrink-0 items-center justify-center rounded-full bg-panel disabled:opacity-40';
  return (
    <article className="flex h-full flex-col">
      <Link href={href} tabIndex={-1} aria-hidden className="flex aspect-square min-h-0 items-center justify-center rounded-[30px] bg-panel">
        <ProductImage imageId={p.imageId} className="size-[57%]" />
      </Link>
      <h3 className="mt-[18px] text-[17px] leading-[1.22] font-semibold"><Link href={href}>{p.name}</Link></h3>
      <p className="mt-1.5 flex items-baseline gap-2.5"><span className="text-[20px] font-semibold">{formatMoney(p.price, p.currency)}</span>{p.khr != null && <span className="text-xs text-faint">{formatKhr(p.khr)}</span>}</p>
      <div className="mt-auto flex flex-wrap gap-2.5 pt-[17px]">
        {/* On a card there is no size to choose, so both buttons open the product when it has more than one. */}
        <Link href={href} aria-label={t('buyItem', { name: p.name })} className={cn(buttonVariants({ size: 'shop' }), 'h-13 flex-1 px-4', !p.inStock && 'opacity-40')}>{p.inStock ? t('buyNow') : t('soldOut')}</Link>
        {p.onlyVariantId
          ? <AddButton variantIds={[p.onlyVariantId]} disabled={!p.inStock} label={t('addItem', { name: p.name })} className={round}><CartAddIcon /></AddButton>
          : <Link href={href} aria-label={t('chooseItem', { name: p.name })} className={round}><CartAddIcon /></Link>}
      </div>
    </article>
  );
}

export function ProductGrid({ products }: { products: ShopProduct[] }) {
  return <ul className="grid grid-cols-2 gap-x-3 gap-y-9 md:grid-cols-3 md:gap-x-5 lg:grid-cols-4 lg:gap-y-12">{products.map((p) => <li key={p.id}><ProductCard product={p} /></li>)}</ul>;
}

export function ShopHeading({ children, as: Tag = 'h2', className }: { children: React.ReactNode; as?: 'h1' | 'h2'; className?: string }) {
  return <Tag className={cn('font-display text-[40px] leading-[1.04] font-extrabold tracking-[-0.03em] lg:text-display', className)}>{children}</Tag>;
}
export const Page = ({ children, className }: { children: React.ReactNode; className?: string }) => <main id="main" className={cn('mx-auto max-w-[1440px] px-4 lg:px-12', className)}>{children}</main>;

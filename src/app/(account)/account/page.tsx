import type { Metadata } from 'next';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { ProductImage } from '@/components/product-image';
import { buttonVariants } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/states';
import { ProfileForm } from '@/features/account/profile-form';
import type { OrderStep } from '@/features/checkout/types';
import { formatDay } from '@/lib/date';
import { formatMoney } from '@/lib/money';
import { requireUser } from '@/lib/session';
import { cn } from '@/lib/utils';
import { getProfile } from '@/services/account.service';
import { savedItems } from '@/services/cart.service';
import { myOrders } from '@/services/checkout.service';

export const metadata: Metadata = { title: 'My account' };
const TABS = ['orders', 'saved', 'details'] as const;
const COLOR: Partial<Record<OrderStep, string>> = { waiting: 'text-bad', cancelled: 'text-muted' };
const row = 'grid min-h-[110px] items-center gap-x-4 gap-y-3 rounded-[28px] bg-panel p-6';
const pill = cn(buttonVariants({ size: 'sm' }), 'bg-white px-[23px] text-ink');

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ tab?: string | string[] }> }) {
  await requireUser();
  const { tab: raw } = await searchParams;
  const tab = TABS.find((x) => x === raw) ?? 'orders';
  const t = await getTranslations('account');
  return (
    <main id="main" className="mx-auto max-w-[1440px] px-4 pt-1 pb-20 lg:px-12">
      <h1 className="font-display text-[40px] leading-[1.2] font-bold lg:text-[56px]">{t('title')}</h1>
      <nav aria-label={t('title')} className="mt-[26px]">
        <ul className="flex flex-wrap gap-2">
          {TABS.map((x) => <li key={x}><Link href={x === 'orders' ? '/account' : `/account?tab=${x}`} aria-current={x === tab ? 'page' : undefined} className={cn('flex h-12 items-center rounded-full px-6 font-bold', x === tab ? 'bg-ink text-white' : 'bg-panel')}>{t(x)}</Link></li>)}
        </ul>
      </nav>
      <div className="mt-9">{tab === 'orders' ? <Orders /> : tab === 'saved' ? <Saved /> : <ProfileForm profile={await getProfile()} />}</div>
    </main>
  );
}

async function Orders() {
  const [t, orders] = await Promise.all([getTranslations('account'), myOrders()]);
  if (!orders.length) return <div className="rounded-[28px] bg-panel"><EmptyState className="py-16" title={t('noOrders')} text={t('noOrdersText')} /></div>;
  return (
    <ul className="space-y-4">
      {orders.map((o) => (
        <li key={o.id} className={cn(row, 'grid-cols-[1fr_auto] lg:grid-cols-[1fr_182px_1fr] lg:px-7 xl:grid-cols-[842px_166px_1fr]')}>
          <div className="min-w-0"><h2 className="font-display text-[24px] leading-[1.2] font-bold">{o.number}</h2><p className="mt-1.5 truncate text-muted">{o.lines.map((l) => l.name).join(', ')}</p></div>
          <div className="text-right text-sm lg:text-left"><p className="text-muted">{formatDay(o.createdAt)}</p><p className={cn('mt-1.5 font-bold', COLOR[o.step])}>{t(`steps.${o.step}`)}</p></div>
          <div className="col-span-2 flex items-center justify-between gap-4 lg:col-span-1">
            <p className="text-[24px] font-bold tracking-[-0.01em]">{formatMoney(o.totals.total, o.totals.currency)}</p>
            {o.paid ? <Link href={`/orders/${o.id}/receipt`} aria-label={t('receiptOf', { number: o.number })} className={pill}>{t('receipt')}</Link>
              : o.step === 'waiting' && o.method === 'KHQR' && <Link href={`/checkout/pay/${o.id}`} aria-label={t('payOf', { number: o.number })} className={pill}>{t('pay')}</Link>}
          </div>
        </li>
      ))}
    </ul>
  );
}

async function Saved() {
  const [t, items] = await Promise.all([getTranslations('account'), savedItems()]);
  if (!items.length) return <div className="rounded-[28px] bg-panel"><EmptyState className="py-16" title={t('noSaved')} text={t('noSavedText')} /></div>;
  return (
    <ul className="space-y-4">
      {items.map((i) => (
        <li key={i.variantId} className={cn(row, 'grid-cols-[auto_1fr_auto]')}>
          <ProductImage imageId={i.imageId ?? null} className="size-[62px]" />
          <div><h2 className="font-display text-[24px] leading-[1.2] font-bold">{i.productName}</h2>
            <p className="mt-1.5 text-muted">{!i.sellable ? t('notSold') : i.inStock === false ? t('soldOut') : i.unitPrice != null ? formatMoney(i.unitPrice, i.currency ?? 'USD') : ''}</p></div>
          {i.sellable && <Link href={`/products/${i.productSlug}`} aria-label={t('viewItem', { name: i.productName })} className={pill}>{t('view')}</Link>}
        </li>
      ))}
    </ul>
  );
}

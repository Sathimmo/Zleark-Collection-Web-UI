import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { CheckIcon } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { LineList } from '@/features/checkout/line-list';
import { loadOrder } from '@/features/checkout/load-order';
import { Refresh } from '@/features/checkout/refresh';
import { Page, ShopHeading } from '@/features/shop/product-card';
import { formatMoney } from '@/lib/money';
import { checkPayment } from '@/services/checkout.service';

export const metadata: Metadata = { title: 'Payment received' };

export default async function DonePage({ params }: { params: Promise<{ orderId: string }> }) {
  const [order, t] = await Promise.all([loadOrder((await params).orderId), getTranslations('done')]);
  if (order.step === 'cancelled') redirect('/account');
  // The payment is confirmed first and the order a moment later. After ABA PayWay the bank can also need a moment.
  const paid = order.paid || (await checkPayment(order.id).catch(() => null)) === 'SUCCEEDED';
  if (!paid && order.method === 'KHQR') redirect(`/checkout/pay/${order.id}`);
  const { totals } = order;
  return (
    <Page className="flex flex-col items-center pt-8 pb-20 text-center lg:pt-10">
      {!order.paid && <Refresh />}
      <div className="flex size-[120px] items-center justify-center rounded-full bg-good-soft text-good">{paid && <CheckIcon className="size-[50px]" strokeWidth={2.300} />}</div>
      <ShopHeading as="h1" className="mt-[35px]">{paid ? t('title') : t('waiting')}</ShopHeading>
      <p role="status" className="mt-4 text-faint">{paid ? t('text') : t('waitingText')}</p>
      <section aria-label={t('order', { number: order.number })} className="mt-10 w-full max-w-[720px] rounded-panel bg-panel px-5 pt-[34px] pb-9 text-left md:px-9">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-section font-extrabold">{t('order', { number: order.number })}</h2>
          {paid && <p className="text-xs font-medium text-good">{t('paidWith', { total: formatMoney(totals.total, totals.currency), method: t(`methods.${order.method as 'KHQR'}`) })}</p>}
        </div>
        <LineList className="mt-[27px] space-y-7" lines={order.lines} currency={totals.currency} />
        {order.delivery && <p className="mt-8 flex justify-between text-faint">{t('delivery')}<span className="text-sm font-semibold text-ink">{formatMoney(totals.delivery, totals.currency)}</span></p>}
      </section>
      <div className="mt-9 grid w-full max-w-[720px] gap-3 md:grid-cols-2">
        <Button asChild size="shopWide"><Link href={`/orders/${order.id}/receipt`}>{t('receipt')}</Link></Button>
        <Button asChild size="shopWide" variant="outline"><Link href="/products">{t('keepShopping')}</Link></Button>
      </div>
    </Page>
  );
}

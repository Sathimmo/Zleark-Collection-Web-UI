import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { loadOrder } from '@/features/checkout/load-order';
import { ScanToPay } from '@/features/checkout/scan-to-pay';
import { Page } from '@/features/shop/product-card';

export const metadata: Metadata = { title: 'Scan to pay' };

export default async function PayPage({ params }: { params: Promise<{ orderId: string }> }) {
  const order = await loadOrder((await params).orderId);
  if (order.paid) redirect(`/checkout/done/${order.id}`);
  if (order.step === 'cancelled') redirect('/account');
  return <Page className="pt-6 pb-20 lg:pt-8"><ScanToPay order={order} /></Page>;
}

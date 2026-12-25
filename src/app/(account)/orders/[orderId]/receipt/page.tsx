import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Receipt } from '@/features/account/receipt';
import { loadOrder } from '@/features/checkout/load-order';

export const metadata: Metadata = { title: 'Your receipt' };

export default async function ReceiptPage({ params }: { params: Promise<{ orderId: string }> }) {
  const order = await loadOrder((await params).orderId);
  if (!order.paid) redirect('/account');
  return <main id="main" className="mx-auto max-w-[1440px] px-4 pt-[5px] pb-16 lg:px-6 lg:pr-12 print:p-0"><Receipt order={order} /></main>;
}

import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { CheckoutForm } from '@/features/checkout/checkout-form';
import { Page } from '@/features/shop/product-card';
import { requireUser } from '@/lib/session';
import { getProfile } from '@/services/account.service';
import { getCart } from '@/services/cart.service';

export const metadata: Metadata = { title: 'Checkout' };

export default async function CheckoutPage() {
  await requireUser();
  const [cart, profile] = await Promise.all([getCart(), getProfile().catch(() => null)]);
  if (!cart.lines.length || cart.lines.some((l) => l.problem)) redirect('/cart');
  return <Page className="pt-6 pb-20 lg:pt-8"><CheckoutForm cart={cart} name={[profile?.firstName, profile?.lastName].filter(Boolean).join(' ')} phone={profile?.phone ?? ''} /></Page>;
}

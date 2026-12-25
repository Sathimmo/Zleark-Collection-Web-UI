import 'server-only';
import { SHOP } from '@/constants/shop';
import { stepOf, type Address } from '@/features/checkout/order';
import type { CustomerOrder, OnlineMethod, PaymentStart, Totals } from '@/features/checkout/types';
import { api } from '@/lib/api';
import { customerDetails } from '@/lib/variant';
import type { components } from '@/types/api/order';
import { addToCart } from './cart.service';
import { resolveVariants } from './catalog.service';
import type { Page } from './page';
import { inRiel, khrPerUsd } from './shop.service';

type Order = Required<components['schemas']['OrderResponse']>;
type Quote = Required<components['schemas']['QuoteResponse']>;
export type Delivery = Address & { recipientName: string; phone: string };
type Request = { paymentMethod: OnlineMethod; couponCode?: string; delivery?: Delivery };

const toTotals = (o: Pick<Order, 'subtotal' | 'discountTotal' | 'shippingFee' | 'grandTotal' | 'currency' | 'couponCode'>, rate: number | null): Totals => ({
  subtotal: o.subtotal, discount: o.discountTotal, delivery: o.shippingFee, total: o.grandTotal, currency: o.currency, coupon: o.couponCode ?? null,
  khr: o.currency === 'USD' ? inRiel(o.grandTotal, rate) : null,
});

/** The provinces with a delivery fee. */
export const provinces = async () => (await api<{ provinces: string[] }[]>('/shipping/zones')).flatMap((z) => z.provinces);

/** What the cart would cost now. Nothing is saved, so the name and phone are not needed yet. */
export async function quote(method: OnlineMethod, coupon: string | undefined, province: string | null): Promise<Totals> {
  const delivery = province ? { recipientName: '-', phone: '000000', line: '-', district: '-', province } : undefined;
  const [q, rate] = await Promise.all([
    api<Quote>('/checkout/quote', { method: 'POST', body: { paymentMethod: method, couponCode: coupon, delivery } satisfies Request }), khrPerUsd(),
  ]);
  return toTotals(q, rate);
}

export const placeOrder = async (key: string, request: Request) =>
  (await api<Order>('/checkout', { method: 'POST', idempotencyKey: key, body: request })).id;

async function toOrders(orders: Order[]): Promise<CustomerOrder[]> {
  const ids = [...new Set(orders.flatMap((o) => o.lines.map((l) => l.variantId!)))];
  // The order keeps only the name; a size that is no longer sold has no picture and no details.
  const [variants, rate] = await Promise.all([ids.length ? resolveVariants(ids).catch(() => new Map()) : new Map(), khrPerUsd()]);
  return orders.map((o) => ({
    id: o.id, number: o.orderNumber, step: stepOf(o), paid: o.paid, delivery: o.delivery, method: o.paymentMethod, createdAt: o.createdAt, paidAt: o.confirmedAt ?? null,
    expiresAt: o.expiresAt ?? null, totals: toTotals(o, rate),
    lines: o.lines.map((l) => {
      const v = variants.get(l.variantId!);
      return { variantId: l.variantId!, name: l.productName!, details: customerDetails(v?.attributes), imageId: v?.mainImageId ?? null, quantity: l.quantity!, lineTotal: l.lineTotal! };
    }),
  }));
}

export const getOrder = async (id: string) => (await toOrders([await api<Order>(`/orders/${id}`)]))[0]!;
/** The last 50 orders, newest first. */
export const myOrders = async () => toOrders((await api<Page<Order>>('/orders', { query: { size: 50, sort: 'createdAt,desc' } })).content);

type Payment = { status: 'PENDING' | 'SUCCEEDED' | 'FAILED' | 'CANCELLED' };
type Action = { type: 'KHQR' | 'FORM' | 'CARD' | 'CASH'; qr?: string; url?: string; fields?: Record<string, string>; expiresAt?: string };

export async function startPayment(orderId: string): Promise<PaymentStart> {
  const { action: a } = await api<{ action: Action }>(`/payments/orders/${orderId}/initiate`, { method: 'POST' });
  if (a.type === 'KHQR') return { type: 'KHQR', qr: a.qr!, codeEndsAt: a.expiresAt ?? null };
  if (a.type === 'FORM') return { type: 'FORM', url: a.url!, fields: a.fields ?? {} };
  return { type: a.type };
}
export const checkPayment = async (orderId: string) => (await api<Payment>(`/payments/orders/${orderId}/check`, { method: 'POST' })).status;

/** Cancels the unpaid order and puts its products back in the cart, to choose another way to pay. */
export async function backToCart(orderId: string) {
  const order = await api<Order>(`/orders/${orderId}`);
  if (order.status !== 'CANCELLED') await api(`/orders/${orderId}/cancel`, { method: 'POST', body: { reason: 'Customer chose another way to pay' } });
  for (const line of order.lines) await addToCart(line.variantId!, line.quantity!).catch(() => null);
}

export const HOME_PROVINCE = SHOP.province;

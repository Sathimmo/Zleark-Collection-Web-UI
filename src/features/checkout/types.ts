import type { Money } from '@/features/shop/types';

export const ONLINE_METHODS = ['KHQR', 'ABA_PAYWAY', 'CARD', 'CASH'] as const;
export type OnlineMethod = (typeof ONLINE_METHODS)[number];
export type Totals = { subtotal: number; discount: number; delivery: number; total: number; khr: number | null; currency: Money; coupon: string | null };
export type OrderLine = { variantId: string; name: string; details: string; imageId: string | null; quantity: number; lineTotal: number };
/** {@code step} is what the customer reads; see {@code stepOf}. */
export type OrderStep = 'waiting' | 'paid' | 'packed' | 'onTheWay' | 'delivered' | 'pickedUp' | 'cancelled';
export type CustomerOrder = {
  id: string; number: string; step: OrderStep; paid: boolean; delivery: boolean; method: string; createdAt: string; paidAt: string | null; expiresAt: string | null;
  lines: OrderLine[]; totals: Totals;
};
export type PaymentStart = { type: 'KHQR'; qr: string; codeEndsAt: string | null } | { type: 'FORM'; url: string; fields: Record<string, string> } | { type: 'CARD' | 'CASH' };

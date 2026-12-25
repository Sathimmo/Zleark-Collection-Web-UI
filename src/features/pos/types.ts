export type Currency = 'USD' | 'KHR';
export type Discount = { type: 'PERCENT' | 'FIXED'; value: number };
export type SellItem = {
  variantId: string; sku: string; name: string; attributes: Record<string, string>; imageId: string | null;
  price: number; currency: Currency; left: number; categoryId: string;
};
export type TicketLineInput = { variantId: string; quantity: number; discount?: Discount | null };
export type QuoteLine = {
  variantId: string; name: string; quantity: number; unitPrice: number; lineTotal: number; before: number | null; staffDiscount: Discount | null;
};
export type TicketQuote = { currency: Currency; lines: QuoteLine[]; subtotal: number; discountTotal: number; total: number; totalKhr: number | null };
export type Sale = {
  id: string; orderNumber: string; status: 'OPEN' | 'PAID' | 'COMPLETED' | 'CANCELLED'; paymentMethod: string; currency: Currency;
  lines: QuoteLine[]; subtotal: number; discountTotal: number; total: number; changeUsd: number | null; changeKhr: number | null;
};
export type KhqrPayment = { qr: string; amountUsd: number | null; amountKhr: number | null; expiresAt: string | null };
export type CashQuote = { enough: boolean; valueUsd: number | null; valueKhr: number | null; changeUsd: number | null; changeKhr: number | null };
/** The size of each line, by variantId. The sale itself does not have it. */
export type Sizes = Record<string, string>;
export const isPaid = (sale: Sale) => sale.status === 'PAID' || sale.status === 'COMPLETED';

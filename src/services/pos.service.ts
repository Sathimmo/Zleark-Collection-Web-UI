import 'server-only';
import { api, apiResponse } from '@/lib/api';
import type { components } from '@/types/api/pos';
import type { CashQuote, KhqrPayment, Sale, SellItem, Sizes, TicketLineInput, TicketQuote } from '@/features/pos/types';
import { sizeOf } from '@/lib/variant';
import { resolveVariants } from './catalog.service';
import { listAll, type Page } from './page';

type S = components['schemas'];

/** Everything that can be sold, one row per size, with the till price and what is left in the shop. */
export async function sellCatalog(): Promise<{ items: SellItem[]; categories: { id: string; name: string }[] }> {
  const [stock, products, categories] = await Promise.all([
    listAll<{ variantId: string; canSell: number }>('/admin/inventory'),
    listAll<{ id: string; categoryId: string }>('/products'),
    api<{ id: string; name: string; children?: { id: string }[] }[]>('/categories'),
  ]);
  // A subcategory counts as its main category.
  const top = new Map(categories.flatMap((c) => [[c.id, c.id], ...(c.children ?? []).map((k) => [k.id, c.id])] as [string, string][]));
  const order = new Map(products.map((p, i) => [p.id, { i, category: top.get(p.categoryId) ?? p.categoryId }]));
  const variant = await resolveVariants(stock.map((s) => s.variantId));
  const items: (SellItem & { order: number })[] = [];
  for (let i = 0; i < stock.length; i += 200) {
    const part = stock.slice(i, i + 200);
    const prices = await api<{ prices: { variantId: string; price: number; currency: 'USD' | 'KHR' }[] }>('/prices/resolve',
      { method: 'POST', body: { variantIds: part.map((s) => s.variantId), channel: 'POS' } });
    const price = new Map(prices.prices.map((p) => [p.variantId, p]));
    for (const s of part) {
      const v = variant.get(s.variantId), p = price.get(s.variantId);
      const place = v && order.get(v.productId);
      if (!v || !p || !place) continue;
      items.push({ variantId: v.variantId, sku: v.sku, name: v.productName, attributes: v.attributes ?? {}, imageId: v.mainImageId ?? null,
        price: p.price, currency: p.currency, left: s.canSell, categoryId: place.category, order: place.i });
    }
  }
  items.sort((a, b) => a.order - b.order || a.sku.localeCompare(b.sku));
  return { items: items.map((i) => ({ variantId: i.variantId, sku: i.sku, name: i.name, attributes: i.attributes, imageId: i.imageId,
    price: i.price, currency: i.currency, left: i.left, categoryId: i.categoryId })), categories: categories.map(({ id, name }) => ({ id, name })) };
}

export async function scan(code: string): Promise<string> {
  return (await api<S['ScanResponse']>(`/pos/scan/${encodeURIComponent(code)}`)).variantId!;
}

/** The sizes that match a text, best first. */
export async function searchVariantIds(q: string): Promise<string[]> {
  return (await api<Page<S['ScanResponse']>>('/pos/products', { query: { q, size: 50 } })).content.map((r) => r.variantId!);
}

const toItems = (lines: TicketLineInput[]) => lines.map(({ variantId, quantity, discount }) => ({ variantId, quantity, discount: discount ?? undefined }));

export async function quote(lines: TicketLineInput[]): Promise<TicketQuote> {
  const q = await api<S['SaleQuoteResponse']>('/pos/quote', { method: 'POST', body: { items: toItems(lines) } });
  return { currency: q.currency!, lines: q.lines!.map(toLine), subtotal: q.subtotal!, discountTotal: q.discountTotal!, total: q.grandTotal!, totalKhr: q.grandTotalKhr ?? null };
}

function toLine(l: S['SaleLineResponse']): TicketQuote['lines'][number] {
  const discount = l.discount ?? 0;
  return {
    variantId: l.variantId!, name: l.name!, quantity: l.quantity!, unitPrice: l.unitPrice!, lineTotal: l.lineTotal!,
    // Both numbers are from the backend; whole cents, so nothing is lost.
    before: discount > 0 ? (Math.round(l.lineTotal! * 100) + Math.round(discount * 100)) / 100 : null,
    staffDiscount: l.staffDiscount ? { type: l.staffDiscount.type!, value: l.staffDiscount.value! } : null,
  };
}

function toSale(s: S['SaleResponse']): Sale {
  return {
    id: s.id!, orderNumber: s.orderNumber!, status: s.status!, paymentMethod: s.paymentMethod!, currency: s.currency!,
    lines: s.lines!.map(toLine), subtotal: s.subtotal!, discountTotal: s.discountTotal!, total: s.grandTotal!,
    changeUsd: s.changeUsd ?? null, changeKhr: s.changeKhr ?? null,
  };
}

export async function createSale(key: string, lines: TicketLineInput[], paymentMethod: 'KHQR' | 'CASH'): Promise<Sale> {
  return toSale(await api<S['SaleResponse']>('/pos/sales', { method: 'POST', idempotencyKey: key, body: { items: toItems(lines), paymentMethod } }));
}
export async function getSale(id: string): Promise<Sale> {
  return toSale(await api<S['SaleResponse']>(`/pos/sales/${id}`));
}
/** The payment must go on when the sizes cannot be read, so a problem here only leaves them out. */
export async function saleSizes(sale: Sale): Promise<Sizes> {
  const variants = await resolveVariants(sale.lines.map((l) => l.variantId)).catch(() => null);
  return Object.fromEntries([...(variants ?? [])].flatMap(([id, v]) => { const size = sizeOf(v.attributes); return size ? [[id, size]] : []; }));
}
export async function checkPayment(id: string): Promise<Sale> {
  return toSale(await api<S['SaleResponse']>(`/pos/sales/${id}/check-payment`, { method: 'POST' }));
}
export async function changeMethod(id: string, paymentMethod: 'KHQR' | 'CASH'): Promise<Sale> {
  return toSale(await api<S['SaleResponse']>(`/pos/sales/${id}/payment-method`, { method: 'PUT', body: { paymentMethod } }));
}
export async function startPayment(id: string): Promise<KhqrPayment> {
  const p = await api<S['SalePaymentResponse']>(`/pos/sales/${id}/payment`, { method: 'POST' });
  return { qr: String(p.action?.qr ?? ''), amountUsd: p.amountUsd ?? null, amountKhr: p.amountKhr ?? null, expiresAt: p.expiresAt ?? null };
}
type Notes = { receivedUsd: number; receivedKhr: number };
export async function quoteCash(id: string, notes: Notes): Promise<CashQuote> {
  const q = await api<S['CashQuoteResponse']>(`/pos/sales/${id}/cash/quote`, { method: 'POST', body: notes });
  return { enough: q.enough!, valueUsd: q.valueUsd ?? null, valueKhr: q.valueKhr ?? null, changeUsd: q.changeUsd ?? null, changeKhr: q.changeKhr ?? null };
}
export async function takeCash(id: string, notes: Notes): Promise<Sale> {
  return toSale(await api<S['SaleResponse']>(`/pos/sales/${id}/cash`, { method: 'POST', body: notes }));
}
export const receiptPdf = (id: string) => apiResponse(`/pos/sales/${id}/receipt`);

export async function rielPerDollar(): Promise<number | null> {
  return api<{ khrPerUsd: number }>('/prices/exchange-rate', { auth: false }).then((r) => r.khrPerUsd, () => null);
}

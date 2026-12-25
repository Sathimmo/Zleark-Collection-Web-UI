import 'server-only';
import { stepOf } from '@/features/checkout/order';
import { TABS, type Board, type BoardOrder, type OpenOrder, type Step, type Tab } from '@/features/orders/types';
import type { LatestOrder } from '@/features/today/types';
import { api, ApiError } from '@/lib/api';
import { capital, colourOf, sizeOf } from '@/lib/variant';
import type { components } from '@/types/api/order';
import { resolveVariants } from './catalog.service';
import type { Page } from './page';

type S = components['schemas'];
type Order = Required<S['OrderResponse']>;
type Row = { id: string; orderNumber: string; step: Step; delivery: boolean; paymentMethod: string; grandTotal: number; currency: 'USD' | 'KHR';
  refundRequest?: { id: string; reason: string; amount?: number; orderTotal: number } | null };

const toOrder = (r: Row): BoardOrder => ({
  id: r.id, number: r.orderNumber, step: r.step, delivery: r.delivery, method: r.paymentMethod, total: r.grandTotal, currency: r.currency,
  refund: r.refundRequest ? { id: r.refundRequest.id, reason: r.refundRequest.reason, amount: r.refundRequest.amount ?? r.refundRequest.orderTotal } : null,
});

/** The orders of one tab, at most 100, and how many each tab has. */
export async function board(tab: Tab): Promise<Board> {
  const b = await api<{ counts: { toPack: number; onTheWay: number; done: number; refunds: number }; orders: Page<Row> }>('/admin/orders/board', { query: { tab: TABS[tab], size: 100 } });
  return { counts: { pack: b.counts.toPack, way: b.counts.onTheWay, done: b.counts.done, refunds: b.counts.refunds }, orders: b.orders.content.map(toOrder) };
}

export async function openOrder(row: BoardOrder): Promise<OpenOrder> {
  const o = await api<Order>(`/admin/orders/${row.id}`);
  const variants = await resolveVariants([...new Set(o.lines.map((l) => l.variantId!))]).catch(() => new Map());
  return {
    ...row, discount: o.discountTotal, fee: o.shippingFee, province: o.province ?? '', name: o.recipientName ?? '', phone: o.recipientPhone ?? '',
    address: [o.addressLine, o.district, o.province].filter(Boolean).join(', '),
    lines: o.lines.map((l) => {
      const a = variants.get(l.variantId!)?.attributes;
      return { variantId: l.variantId!, name: l.productName!, details: [colourOf(a) && capital(colourOf(a)!), sizeOf(a)].filter(Boolean).join(', ') || l.sku!, quantity: l.quantity!, lineTotal: l.lineTotal! };
    }),
  };
}

export const moveOrder = (id: string, to: 'pack' | 'send' | 'deliver') => api(`/admin/orders/${id}/${to}`, { method: 'POST' });
export const approveRefund = (id: string) => api(`/admin/refund-requests/${id}/approve`, { method: 'POST' });
export const refuseRefund = (id: string, reason: string) => api(`/admin/refund-requests/${id}/refuse`, { method: 'POST', body: { reason } });

/** The last five orders of the shop, online and at the till. */
export async function latestOrders(): Promise<LatestOrder[]> {
  const { content } = await api<Page<Order>>('/admin/orders', { query: { size: 5 } });
  return content.map((o) => ({ id: o.id, number: o.orderNumber, online: o.channel === 'ONLINE', method: o.paymentMethod, total: o.grandTotal, currency: o.currency, step: stepOf(o) }));
}

/** The refunds that still need a decision, for the Today page. The count of the report also has the approved ones. */
export async function waitingRefunds(): Promise<{ count: number; number: string; amount: number } | null> {
  try {
    const page = await api<Page<{ orderNumber: string; amount?: number; orderTotal: number }>>('/admin/refund-requests', { query: { status: 'WAITING', size: 1 } });
    const r = page.content[0];
    return { count: page.totalElements, number: r?.orderNumber ?? '', amount: r?.amount ?? r?.orderTotal ?? 0 };
  } catch (e) {
    if (e instanceof ApiError) return null;
    throw e;
  }
}

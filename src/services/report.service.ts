import 'server-only';
import type { Today } from '@/features/today/types';
import { api, apiResponse } from '@/lib/api';

type Response = { day: string; salesToday: number | null; inStore: number | null; online: number | null; orders: number | null; averageOrder: number | null;
  last7Days: { day: string; inStore: number; online: number }[] | null; ordersToPack: number | null; lowStock: number | null; lowStockItems: { name: string }[] | null;
  priceSuggestions: number | null };

export async function today(): Promise<Today> {
  const r = await api<Response>('/admin/reports/today');
  return {
    day: r.day, sales: r.salesToday, inStore: r.inStore, online: r.online, orders: r.orders, average: r.averageOrder, toPack: r.ordersToPack, low: r.lowStock, ideas: r.priceSuggestions,
    lowNames: [...new Set((r.lowStockItems ?? []).map((i) => i.name))],
    week: (r.last7Days ?? []).map((d) => ({ ...d, total: Math.round((d.inStore + d.online) * 100) / 100 })),
  };
}

/** The sales of one day as a PDF. */
export const salesReport = (day: string) => apiResponse('/admin/reports/sales-summary/export', { query: { from: day, to: day, format: 'PDF' } });

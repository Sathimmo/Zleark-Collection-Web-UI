import 'server-only';
import { api } from '@/lib/api';
import type { Page } from './page';

export type Variant = {
  variantId: string; sku: string; barcode?: string; attributes?: Record<string, string>; productId: string; productName: string; mainImageId?: string;
};

/** The sizes behind these ids. Sizes that are no longer sold are left out. */
export async function resolveVariants(ids: string[]): Promise<Map<string, Variant>> {
  const parts = Array.from({ length: Math.ceil(ids.length / 200) }, (_, i) => ids.slice(i * 200, (i + 1) * 200));
  const found = await Promise.all(parts.map((variantIds) => api<Variant[]>('/products/variants/resolve', { method: 'POST', body: { variantIds } })));
  return new Map(found.flat().map((v) => [v.variantId, v]));
}

/** By barcode or SKU. */
export const scanVariant = (code: string) => api<Variant>(`/products/scan/${encodeURIComponent(code)}`);

export const searchVariants = async (q: string) => (await api<Page<Variant>>('/products/variants/search', { query: { q, size: 20 } })).content;

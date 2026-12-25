import 'server-only';
import { api, ApiError } from '@/lib/api';
import { variantDetails } from '@/lib/variant';
import type { components } from '@/types/api/inventory';
import type { Place, StockLine, StockProduct, StockRow } from '@/features/stock/types';
import { resolveVariants, scanVariant, searchVariants, type Variant } from './catalog.service';
import { listAll } from './page';

type S = components['schemas'];
const toProduct = (v: Variant): StockProduct => ({ variantId: v.variantId, name: v.productName, details: variantDetails(v.sku, v.attributes) });

/** One row per size, most pieces in the shop first. */
export async function stockRows(): Promise<StockRow[]> {
  const stock = await listAll<Required<S['StockItemResponse']>>('/admin/inventory');
  const variants = await resolveVariants(stock.map((s) => s.variantId));
  return stock.flatMap((s) => {
    const v = variants.get(s.variantId);
    if (!v) return [];
    // The same rule as "low" in the reports: only products with a reorder level can be low.
    const status = s.canSell <= 0 ? 'soldOut' as const : s.reorderLevel > 0 && s.canSell <= s.reorderLevel ? 'low' as const : 'good' as const;
    return [{ ...toProduct(v), SHOP: s.shop, WAREHOUSE: s.warehouse, held: s.heldForOrders, canSell: s.canSell, status }];
  }).sort((a, b) => b.SHOP - a.SHOP || b.WAREHOUSE - a.WAREHOUSE || a.details.localeCompare(b.details));
}

/** The one product of a scanned code, or else everything that matches the text. */
export async function findProducts(text: string): Promise<{ exact: boolean; products: StockProduct[] }> {
  try {
    return { exact: true, products: [toProduct(await scanVariant(text))] };
  } catch (e) {
    if (!(e instanceof ApiError) || e.status !== 404) throw e;
  }
  return { exact: false, products: (await searchVariants(text)).map(toProduct) };
}

export async function receiveGoods(key: string, supplierName: string, place: Place, lines: StockLine[]) {
  await api('/admin/goods-receipts/direct', { method: 'POST', idempotencyKey: key, body: { supplierName, place, lines } });
}

export async function moveStock(key: string, from: Place, to: Place, lines: StockLine[]) {
  await api('/admin/stock-transfers/move', { method: 'POST', idempotencyKey: key, body: { from, to, lines } });
}

export async function saveCount(place: Place, lines: { variantId: string; counted: number }[], note?: string) {
  await api('/admin/inventory/counts', { method: 'POST', body: { place, lines, note } });
}

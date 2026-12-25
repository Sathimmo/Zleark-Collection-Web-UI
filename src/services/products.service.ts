import 'server-only';
import { nextSku, sizesOf } from '@/features/products/price';
import type { Category, PriceRule, ProductRow } from '@/features/products/types';
import { api, ApiError } from '@/lib/api';
import { resolveVariants } from './catalog.service';
import { listAll } from './page';

type Summary = { id: string; name: string; mainImageId?: string };
type Receipt = { currency: string; lines: { variantId: string; unitCost?: number | null }[] };
type Suggestion = { variantId: string; suggestedPrice: number; cost?: number | null; currency: string };
type Sized = { id: string; sku: string; productId: string };

/** The sizes of these products, by product. {@code all}: also the ones no longer sold. */
async function sizesByProduct(products: Summary[], all = false): Promise<Map<string, Sized[]>> {
  const stocked = await listAll<{ variantId: string }>('/admin/inventory');
  const found = new Map<string, Sized[]>();
  const add = (v: Sized) => found.set(v.productId, [...(found.get(v.productId) ?? []), v]);
  for (const v of (await resolveVariants(stocked.map((s) => s.variantId))).values()) add({ id: v.variantId, sku: v.sku, productId: v.productId });
  // A product that never had stock is asked for on its own, four at a time.
  const queue = products.filter((p) => !found.has(p.id));
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let p = queue.shift(); p; p = queue.shift()) {
      for (const v of await api<{ id: string; sku: string; active: boolean }[]>(`/admin/products/${p.id}/variants`)) if (all || v.active) add({ id: v.id, sku: v.sku, productId: p.id });
    }
  }));
  return found;
}

async function currentPrices(ids: string[]): Promise<Map<string, number>> {
  const parts = Array.from({ length: Math.ceil(ids.length / 200) }, (_, i) => ids.slice(i * 200, (i + 1) * 200));
  const answers = await Promise.all(parts.map((variantIds) => api<{ prices: { variantId: string; price: number }[] }>('/prices/resolve', { method: 'POST', body: { variantIds } })));
  return new Map(answers.flatMap((a) => a.prices.map((p) => [p.variantId, p.price] as const)));
}

/** One row per product. The cost is the one of the last delivery that had a cost. */
export async function productRows(): Promise<ProductRow[]> {
  const products = await listAll<Summary>('/admin/products', { status: 'ACTIVE' });
  const [sizes, receipts, suggestions] = await Promise.all([
    sizesByProduct(products), listAll<Receipt>('/admin/goods-receipts'), listAll<Suggestion>('/admin/prices/suggestions'),
  ]);
  const prices = await currentPrices([...sizes.values()].flat().map((v) => v.id));
  const costs = new Map<string, number>();
  for (const r of receipts) for (const l of r.lines) if (r.currency === 'USD' && l.unitCost != null && !costs.has(l.variantId)) costs.set(l.variantId, l.unitCost);
  const ideas = new Map(suggestions.filter((s) => s.currency === 'USD').map((s) => [s.variantId, s]));
  return products.flatMap((p) => {
    const own = (sizes.get(p.id) ?? []).sort((a, b) => a.sku.length - b.sku.length || a.sku.localeCompare(b.sku));
    if (!own.length) return [];
    const first = <T>(from: Map<string, T>) => own.map((v) => from.get(v.id)).find((x) => x !== undefined) ?? null;
    // The number of the product is the part all its sizes share: ZL-JA-005 of ZL-JA-005-S.
    const sku = /^[A-Z]+-[A-Z]+-\d+/.exec(own[0]!.sku)?.[0] ?? own[0]!.sku;
    return [{ id: p.id, name: p.name, sku, imageId: p.mainImageId ?? null, variantIds: own.map((v) => v.id), cost: first(costs), price: first(prices), suggested: first(ideas)?.suggestedPrice ?? null }];
  });
}

/** The rule behind a suggestion. A store manager may not read rules and gets null. */
export async function ruleOf(variantIds: string[]): Promise<PriceRule | null> {
  try {
    for (const id of variantIds) {
      const ruleId = (await api<{ status: string; ruleId?: string | null }[]>(`/admin/prices/${id}`)).find((p) => p.ruleId)?.ruleId;
      if (!ruleId) continue;
      const rule = await api<{ minMargin: number; method: string; value: number }>(`/admin/pricing-rules/${ruleId}`);
      return { minMargin: rule.minMargin, markup: rule.method === 'MARKUP' ? rule.value : null };
    }
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
  }
  return null;
}

/** The same price for every size of the product. Safe to send again. */
export async function setPrice(variantIds: string[], price: number) {
  for (const id of variantIds) await api(`/admin/prices/${id}`, { method: 'PUT', body: { price, currency: 'USD' } });
}

export async function categoriesForNew(): Promise<Category[]> {
  // Every product counts, also without stock or out of the shop: a number is never used twice.
  const [tree, sizes] = await Promise.all([api<{ id: string; name: string; slug: string }[]>('/categories'), listAll<Summary>('/admin/products').then((p) => sizesByProduct(p, true))]);
  const skus = [...sizes.values()].flat().map((v) => v.sku);
  return tree.map((c) => ({ id: c.id, name: c.name, sizes: sizesOf(c.slug), sku: nextSku(c.slug, skus) }));
}

export async function uploadPicture(file: File): Promise<string> {
  const form = new FormData();
  form.set('file', file);
  return (await api<{ id: string }>('/media', { method: 'POST', body: form })).id;
}

/** The gateway stops waiting after 3 seconds while the backend still works. The same key asks for the same answer, so once more is safe. */
async function patient<T>(work: () => Promise<T>): Promise<T> {
  try {
    return await work();
  } catch (e) {
    if (!(e instanceof ApiError) || ![503, 504].includes(e.status)) throw e;
    await new Promise((done) => setTimeout(done, 2_000));
    return work();
  }
}

export type NewProduct = { name: string; categoryId: string; imageId: string | null; cost: number; price: number; sizes: { sku: string; size: string; pieces: number }[] };

/**
 * Makes the product, then books its first pieces as a delivery, because only a delivery can carry the cost.
 * The same key can be sent again after an error: nothing is made twice.
 */
export async function addProduct(key: string, p: NewProduct) {
  const { product } = await patient(() => api<{ product: { variants: { id: string; sku: string }[] } }>('/admin/products/full', {
    method: 'POST', idempotencyKey: key,
    body: { name: p.name, categoryId: p.categoryId, imageIds: p.imageId ? [p.imageId] : [], price: p.price, place: 'SHOP',
      sizes: p.sizes.map((s) => ({ variant: { sku: s.sku, attributes: { size: s.size } }, startingStock: 0 })) },
  }));
  const ids = new Map(product.variants.map((v) => [v.sku, v.id]));
  const lines = p.sizes.filter((s) => s.pieces > 0).map((s) => ({ variantId: ids.get(s.sku.toUpperCase())!, quantity: s.pieces, unitCost: p.cost }));
  if (lines.length) await patient(() => api('/admin/goods-receipts/direct', { method: 'POST', idempotencyKey: `${key}-pieces`, body: { supplierName: 'Starting stock', place: 'SHOP', currency: 'USD', lines } }));
}

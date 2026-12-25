import 'server-only';
import { api, ApiError } from '@/lib/api';
import { SORTS, type SortName } from '@/constants/shop';
import type { ProductDetail, ShopCategory, ShopProduct, ShopVariant } from '@/features/shop/types';
import { colourOf, sizeOf, sortSizes } from '@/lib/variant';
import { listAll } from './page';

type Summary = { id: string; slug: string; name: string; categoryId: string; mainImageId?: string };
type Detail = { id: string; slug: string; name: string; description?: string; category: { id: string; name: string; slug: string }; imageIds: string[];
  variants: { id: string; sku: string; attributes?: Record<string, string>; active: boolean }[] };
type Hit = { id: string; minPrice?: number; currency?: 'USD' | 'KHR'; inStock: boolean };
type CategoryTree = { id: string; name: string; slug: string; children?: CategoryTree[] };
type Catalog = { products: ShopProduct[]; categories: ShopCategory[]; khrPerUsd: number | null };

/** Riel per dollar, or null while nobody has set it. */
export const khrPerUsd = () => api<{ khrPerUsd: number }>('/prices/exchange-rate', { auth: false }).then((r) => r.khrPerUsd, () => null);

/** Riel next to a dollar price, only to read. What is charged is the dollar amount of the backend. Rounded to 100 like the till does. */
export const inRiel = (usd: number, rate: number | null) => (rate ? Math.round((usd * rate) / 100) * 100 : null);

const variantOf = (v: Detail['variants'][number]): ShopVariant => ({ variantId: v.id, sku: v.sku, colour: colourOf(v.attributes), size: sizeOf(v.attributes) });

// Public data, the same for every visitor, so it is kept for a minute instead of asked for every page view.
const DETAIL_TTL = 10 * 60_000, CATALOG_TTL = 60_000;
const details = new Map<string, { at: number; value: Detail }>();
let kept: { at: number; value: Catalog } | null = null;
let loading: Promise<Catalog> | null = null;

async function loadCatalog(): Promise<Catalog> {
  const [list, hits, tree, rate] = await Promise.all([
    listAll<Summary>('/products', {}, false), listAll<Hit>('/search/products', {}, false),
    api<CategoryTree[]>('/categories', { auth: false }), khrPerUsd(),
  ]);
  const categories = tree.map(({ id, name, slug }) => ({ id, name, slug }));
  const top = new Map(tree.flatMap((c) => [c, ...(c.children ?? [])].map((k) => [k.id, c.id] as const)));
  const queue = list.filter((p) => { const old = details.get(p.slug); return !old || Date.now() - old.at > DETAIL_TTL; });
  // Four at a time: the gateway limits how fast one address may ask.
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let p = queue.shift(); p; p = queue.shift()) {
      const value = await api<Detail>(`/products/${encodeURIComponent(p.slug)}`, { auth: false }).catch(() => null);
      if (value) details.set(p.slug, { at: Date.now(), value });
    }
  }));
  const hit = new Map(hits.map((h) => [h.id, h]));
  const products = list.flatMap((p): ShopProduct[] => {
    const h = hit.get(p.id), variants = details.get(p.slug)?.value.variants.filter((v) => v.active).map(variantOf) ?? [];
    if (h?.minPrice == null || !variants.length) return []; // no price yet: cannot be sold
    return [{ id: p.id, slug: p.slug, name: p.name, categoryId: top.get(p.categoryId) ?? p.categoryId, imageId: p.mainImageId ?? null,
      price: h.minPrice, currency: h.currency ?? 'USD', khr: h.currency === 'KHR' ? null : inRiel(h.minPrice, rate), inStock: h.inStock,
      colours: [...new Set(variants.flatMap((v) => v.colour ?? []))], sizes: sortSizes(variants.flatMap((v) => v.size ?? [])),
      onlyVariantId: variants.length === 1 ? variants[0]!.variantId : null }];
  });
  return { products, categories, khrPerUsd: rate };
}

export async function catalog(): Promise<Catalog> {
  if (!kept || Date.now() - kept.at > CATALOG_TTL) {
    loading ??= loadCatalog().then((value) => { kept = { at: Date.now(), value }; return value; }).finally(() => { loading = null; });
    if (!kept) return loading;
    loading.catch(() => null); // the old list is shown while the new one loads
  }
  return kept!.value;
}

/** Products in the order of the search, best first. */
export async function searchProducts(q: string, sort: SortName): Promise<ShopProduct[]> {
  const [{ products }, hits] = await Promise.all([
    catalog(), listAll<Hit>('/search/products', { q: q || undefined, sort: q && sort === 'popular' ? 'RELEVANCE' : SORTS[sort] }, false),
  ]);
  const byId = new Map(products.map((p) => [p.id, p]));
  return hits.flatMap((h) => byId.get(h.id) ?? []);
}

export async function productDetail(slug: string, signedIn: boolean): Promise<ProductDetail | null> {
  let p: Detail;
  try {
    p = await api<Detail>(`/products/${encodeURIComponent(slug)}`, { auth: false });
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
  const active = p.variants.filter((v) => v.active);
  const ids = active.map((v) => v.id);
  const [prices, stock, { products }, rate] = await Promise.all([
    Promise.all(ids.map((id) => api<{ price: number; currency: 'USD' | 'KHR' }>(`/prices/${id}`, { auth: false, query: { channel: 'ONLINE' } }).catch(() => null))),
    // The gateway shows stock per size only after log in; a guest sees it when the size goes in the cart.
    signedIn && ids.length ? api<{ variantId: string; available: number }[]>('/inventory/availability', { query: { variantIds: ids } }).catch(() => null) : null,
    catalog(), khrPerUsd(),
  ]);
  const available = stock && new Map(stock.map((s) => [s.variantId, s.available]));
  return {
    id: p.id, slug: p.slug, name: p.name, description: p.description ?? null, category: p.category, imageIds: p.imageIds,
    inStock: products.find((x) => x.id === p.id)?.inStock ?? true,
    variants: active.flatMap((v, i) => {
      const price = prices[i];
      return price ? [{ ...variantOf(v), price: price.price, currency: price.currency, khr: price.currency === 'KHR' ? null : inRiel(price.price, rate),
        available: available ? (available.get(v.id) ?? 0) > 0 : null }] : [];
    }),
  };
}

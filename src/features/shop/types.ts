export type Money = 'USD' | 'KHR';
export type ShopCategory = { id: string; name: string; slug: string };
export type ShopVariant = { variantId: string; sku: string; colour: string | null; size: string | null };
export type ShopProduct = {
  id: string; slug: string; name: string; categoryId: string; imageId: string | null; price: number; currency: Money; khr: number | null; inStock: boolean;
  colours: string[]; sizes: string[]; /** Set when there is no size or color to choose. */ onlyVariantId: string | null;
};
/** {@code available} is null when it is not known, for a guest. */
export type DetailVariant = ShopVariant & { price: number; currency: Money; khr: number | null; available: boolean | null };
export type ProductDetail = {
  id: string; slug: string; name: string; description: string | null; category: ShopCategory; imageIds: string[]; inStock: boolean; variants: DetailVariant[];
};
export type CartLine = {
  variantId: string; name: string; slug: string; imageId: string | null; details: string; quantity: number; lineTotal: number | null; currency: Money;
  /** Why this line cannot be bought, or null. */ problem: 'soldOut' | 'notSold' | null; saved: boolean;
};
export type Cart = { lines: CartLine[]; count: number; subtotal: number | null; currency: Money; khr: number | null };

export type ProductRow = { id: string; name: string; sku: string; imageId: string | null; variantIds: string[]; cost: number | null; price: number | null; suggested: number | null };
/** What the pricing rule says about the open product. Only admins may read rules. */
export type PriceRule = { minMargin: number; markup: number | null };
export type Category = { id: string; name: string; sizes: string[]; sku: string };

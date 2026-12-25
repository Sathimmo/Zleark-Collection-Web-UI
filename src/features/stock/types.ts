export const PLACES = ['SHOP', 'WAREHOUSE'] as const;
export type Place = (typeof PLACES)[number];
export type StockProduct = { variantId: string; name: string; details: string };
export type StockRow = StockProduct & Record<Place, number> & { held: number; canSell: number; status: 'good' | 'low' | 'soldOut' };
export type StockLine = { variantId: string; quantity: number };
export const REASONS = ['lost', 'damaged', 'notSure'] as const;
export type Reason = (typeof REASONS)[number];
export const otherPlace = (place: Place): Place => (place === 'SHOP' ? 'WAREHOUSE' : 'SHOP');

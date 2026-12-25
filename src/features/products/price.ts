// Only to read next to the price box. The backend checks the price when it is saved.
const cents = (n: number) => Math.round(n * 100);

/** What stays after the cost, in dollars and as a whole percent of the price. */
export function keep(price: number, cost: number): { amount: number; percent: number } | null {
  if (!(price > 0)) return null;
  const amount = (cents(price) - cents(cost)) / 100;
  return { amount, percent: Math.round((amount / price) * 100) };
}
export const lowest = (cost: number, minMargin: number) => Math.ceil(cost * (100 + minMargin) - 1e-6) / 100;
/** "95", "95.5" or "95.50"; null for anything else. */
export const parsePrice = (text: string) => (/^\d{1,9}(\.\d{1,2})?$/.test(text.trim()) && Number(text) > 0 ? Number(text) : null);

const CODES: Record<string, string> = { sneakers: 'SN', shoes: 'SH' };
/** The next free number of a category: ZL-JA-005 after ZL-JA-004-XXL. */
export function nextSku(slug: string, skus: string[]): string {
  const start = `ZL-${CODES[slug] ?? (slug.replace(/[^a-z]/gi, '').slice(0, 2).toUpperCase() || 'PR')}-`;
  const used = skus.map((s) => (s.startsWith(start) ? parseInt(s.slice(start.length), 10) : 0)).filter(Number.isFinite);
  return start + String(Math.max(0, ...used) + 1).padStart(3, '0');
}

const LETTERS = ['S', 'M', 'L', 'XL', 'XXL'];
const SIZES: Record<string, string[]> = { trousers: ['30', '32', '34', '36'], suits: ['48', '50', '52', '54'], sneakers: ['40', '41', '42', '43', '44'], shoes: ['40', '41', '42', '43', '44'] };
/** Figma shows S to XXL for a jacket. */
export const sizesOf = (slug: string) => SIZES[slug] ?? LETTERS;

type Attributes = Record<string, string> | undefined;
const isColour = (key: string) => /^colou?r$/i.test(key), isSize = (key: string) => /^size$/i.test(key);
const find = (a: Attributes, is: (key: string) => boolean) => Object.entries(a ?? {}).find(([key]) => is(key))?.[1] ?? null;

export const colourOf = (a: Attributes) => find(a, isColour);
export const sizeOf = (a: Attributes) => find(a, isSize);
export const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** "ZL-TR-002, khaki, 32": SKU, then color, then the rest, size last. */
export function variantDetails(sku: string, attributes?: Attributes): string {
  const rank = (key: string) => (isColour(key) ? 0 : isSize(key) ? 2 : 1);
  return [sku, ...Object.entries(attributes ?? {}).sort(([a], [b]) => rank(a) - rank(b)).map(([, value]) => value)].join(', ');
}

/** "Black, size L" for customers. */
export function customerDetails(attributes?: Attributes): string {
  const rest = Object.entries(attributes ?? {}).filter(([key]) => !isColour(key) && !isSize(key)).map(([, value]) => value);
  const size = sizeOf(attributes);
  const parts = [colourOf(attributes), ...rest, size && `size ${size}`].filter((x): x is string => !!x);
  return parts.length ? capital(parts.join(', ')) : '';
}

const LETTERS = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];
/** Each size once: numbers from small to large, then S, M, L. */
export function sortSizes(sizes: string[]): string[] {
  const rank = (s: string) => (LETTERS.includes(s.toUpperCase()) ? 1_000 + LETTERS.indexOf(s.toUpperCase()) : Number.isFinite(Number(s)) ? Number(s) : 2_000);
  return [...new Set(sizes)].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
}

import type { Place, StockRow } from './types';

/** What was typed per product; an empty text is "not counted". */
export type Counts = Record<string, string>;

export function countSummary(rows: StockRow[], place: Place, counts: Counts) {
  const lines = rows.flatMap((r) => (counts[r.variantId] ? [{ variantId: r.variantId, counted: Number(counts[r.variantId]), difference: Number(counts[r.variantId]) - r[place] }] : []));
  return {
    lines,
    missing: lines.reduce((n, l) => n + Math.max(-l.difference, 0), 0),
    extra: lines.reduce((n, l) => n + Math.max(l.difference, 0), 0),
  };
}

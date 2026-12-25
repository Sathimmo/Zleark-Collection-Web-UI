import { describe, expect, it } from 'vitest';
import { countSummary } from '@/features/stock/count';
import type { StockRow } from '@/features/stock/types';
import { variantDetails } from '@/lib/variant';

const row = (variantId: string, SHOP: number): StockRow => ({ variantId, name: variantId, details: '', SHOP, WAREHOUSE: 1, held: 0, canSell: SHOP, status: 'good' });

describe('countSummary', () => {
  const rows = [row('a', 12), row('b', 4), row('c', 0)];
  it('counts missing and extra pieces apart', () => {
    expect(countSummary(rows, 'SHOP', { a: '11', b: '6' })).toMatchObject({ missing: 1, extra: 2, lines: [{ variantId: 'a', counted: 11 }, { variantId: 'b', counted: 6 }] });
  });
  it('leaves out empty boxes but takes a typed 0', () => {
    expect(countSummary(rows, 'SHOP', { a: '', b: '0' })).toMatchObject({ missing: 4, extra: 0, lines: [{ variantId: 'b', counted: 0 }] });
  });
  it('compares with the chosen place', () => {
    expect(countSummary(rows, 'WAREHOUSE', { a: '1' }).lines[0]?.difference).toBe(0);
  });
});

it('shows SKU, color, then size', () => {
  expect(variantDetails('ZL-1', { size: '42', fit: 'slim', colour: 'white' })).toBe('ZL-1, white, slim, 42');
  expect(variantDetails('ZL-1')).toBe('ZL-1');
});

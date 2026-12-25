import { expect, test } from 'vitest';
import { emptyTicket, parseDiscount, ticketReducer, toInput } from '@/features/pos/ticket';
import type { SellItem } from '@/features/pos/types';

const item: SellItem = { variantId: 'v1', sku: 'ZL-SN-001', name: 'Sneakers', attributes: {}, imageId: null, price: 89, currency: 'USD', left: 12, categoryId: 'c' };

test('scanning the same product again adds one piece', () => {
  let t = ticketReducer(emptyTicket(), { type: 'add', item });
  t = ticketReducer(t, { type: 'add', item });
  expect(toInput(t)).toEqual([{ variantId: 'v1', quantity: 2, discount: null }]);
});
test('a changed ticket gets a new Idempotency-Key', () => {
  const a = ticketReducer(emptyTicket(), { type: 'add', item });
  const b = ticketReducer(a, { type: 'discount', variantId: 'v1', discount: { type: 'PERCENT', text: '10' } });
  expect(b.key).not.toBe(a.key);
  expect(toInput(b)[0]!.discount).toEqual({ type: 'PERCENT', value: 10 });
});
test.each([['', null], ['0', null], ['abc', null], ['-5', null], ['1.234', null], ['101', null], ['7,5', 7.5], ['100', 100]])('percent "%s"', (text, value) => {
  expect(parseDiscount({ type: 'PERCENT', text })).toEqual(value === null ? null : { type: 'PERCENT', value });
});
test('dollars can be above 100', () => expect(parseDiscount({ type: 'FIXED', text: '120.50' })).toEqual({ type: 'FIXED', value: 120.5 }));

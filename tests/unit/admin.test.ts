import { describe, expect, test } from 'vitest';
import { keep, lowest, nextSku, parsePrice, sizesOf } from '@/features/products/price';
import { StaffSchema } from '@/features/staff/schema';
import { mayEdit, rolesFor } from '@/features/staff/types';
import { dayInPhnomPenh, formatLongDay, formatWeekday } from '@/lib/date';

describe('prices', () => {
  test('the numbers of the Figma page', () => {
    expect(keep(219, 130)).toEqual({ amount: 89, percent: 41 });
    expect(lowest(130, 25)).toBe(162.5);
  });
  test('cents stay exact and the lowest price rounds up', () => {
    expect(keep(0.3, 0.1)?.amount).toBe(0.2);
    expect(keep(0, 10)).toBeNull();
    expect(lowest(10.01, 25)).toBe(12.52);
    expect(lowest(70, 10)).toBe(77);
  });
  test('only real prices are read', () => {
    expect(['95', '95.5', ' 95.50 '].map(parsePrice)).toEqual([95, 95.5, 95.5]);
    expect(['', '0', '.', '1.234', '-5', '1e5'].map(parsePrice)).toEqual(Array(6).fill(null));
  });
});

describe('product numbers', () => {
  test('the next one after the highest, sizes ignored', () => expect(nextSku('jackets', ['ZL-JA-002-XXL', 'ZL-JA-004', 'ZL-SN-009'])).toBe('ZL-JA-005'));
  test('shoes and sneakers do not share numbers', () => expect([nextSku('shoes', ['ZL-SN-001']), nextSku('sneakers', [])]).toEqual(['ZL-SH-001', 'ZL-SN-001']));
  test('jackets go from S to XXL', () => expect(sizesOf('jackets')).toEqual(['S', 'M', 'L', 'XL', 'XXL']));
});

describe('staff', () => {
  test('an admin does not touch admins, a super admin does', () => {
    expect([mayEdit('ADMIN', 'ADMIN'), mayEdit('ADMIN', 'CASHIER'), mayEdit('SUPER_ADMIN', 'ADMIN')]).toEqual([false, true, true]);
    expect(rolesFor('ADMIN')).toEqual(['CASHIER', 'INVENTORY_CLERK', 'STORE_MANAGER']);
    expect(rolesFor('SUPER_ADMIN')).toHaveLength(4);
    expect(rolesFor('SUPER_ADMIN', 'SUPER_ADMIN')).toContain('SUPER_ADMIN');
  });
  test('a first and a last name, a phone and an email are needed', () => {
    const wrong = StaffSchema.safeParse({ fullName: 'Dara', phone: 'abc', email: 'x', role: 'CASHIER' });
    expect(wrong.error?.issues.map((i) => i.message)).toEqual(['needName', 'needPhone', 'needEmail']);
  });
});

test('days are days in Phnom Penh', () => {
  expect(formatLongDay('2026-12-24')).toBe('Thursday, 24 December 2026');
  expect(formatWeekday('2026-12-25')).toBe('Fri');
  expect(dayInPhnomPenh(new Date('2026-12-24T18:00:00Z'))).toBe('2026-12-25');
});

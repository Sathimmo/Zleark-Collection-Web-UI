import { describe, expect, it } from 'vitest';
import { ProfileSchema, SignupSchema } from '@/features/account/schema';
import { parseAddress, stepOf } from '@/features/checkout/order';
import { formatDay, formatDayTime } from '@/lib/date';
import { pdfOfJpeg } from '@/lib/download';
import { mayOpen } from '@/lib/roles';
import { customerDetails, sortSizes } from '@/lib/variant';

describe('stepOf', () => {
  const order = { status: 'CONFIRMED', paid: true, delivery: true };
  it('follows a delivery', () => {
    expect(stepOf({ ...order, status: 'PENDING_PAYMENT', paid: false })).toBe('waiting');
    expect(stepOf(order)).toBe('paid');
    expect(stepOf({ ...order, packedAt: 'x' })).toBe('packed');
    expect(stepOf({ ...order, packedAt: 'x', sentAt: 'x' })).toBe('onTheWay');
    expect(stepOf({ ...order, packedAt: 'x', sentAt: 'x', completedAt: 'x' })).toBe('delivered');
  });
  it('says picked up without a delivery, and cancelled first', () => {
    expect(stepOf({ ...order, delivery: false, completedAt: 'x' })).toBe('pickedUp');
    expect(stepOf({ ...order, status: 'CANCELLED', packedAt: 'x' })).toBe('cancelled');
  });
});

describe('parseAddress', () => {
  it('takes the last part as the khan', () => {
    expect(parseAddress('No. 12, Street 271, Boeng Salang, Toul Kork', ['phnom penh'], 'Phnom Penh')).toEqual({ line: 'No. 12, Street 271, Boeng Salang', district: 'Toul Kork', province: 'Phnom Penh' });
  });
  it('takes a known province at the end', () => {
    expect(parseAddress('House 1, Ta Khmau, kandal', ['Kandal'], 'Phnom Penh')).toEqual({ line: 'House 1', district: 'Ta Khmau', province: 'Kandal' });
    expect(parseAddress('House 1, Toul Kork, phnom penh', ['phnom penh'], 'Phnom Penh')?.province).toBe('Phnom Penh');
  });
  it('refuses an address with one part', () => {
    expect(parseAddress('Street 271', [], 'Phnom Penh')).toBeNull();
    expect(parseAddress('Street 271, Phnom Penh', [], 'Phnom Penh')).toBeNull();
    expect(parseAddress(' , ', [], 'Phnom Penh')).toBeNull();
  });
});

describe('small texts', () => {
  it('shows days and times of Phnom Penh', () => {
    expect(formatDayTime('2026-12-24T07:15:00Z')).toBe('24 Dec 2026, 2:15 PM');
    expect(formatDay('2026-12-24T18:00:00Z')).toBe('25 Dec 2026');
  });
  it('sorts sizes', () => { expect(sortSizes(['XL', '42', 'M', '40', 'S', 'M'])).toEqual(['40', '42', 'S', 'M', 'XL']); });
  it('describes a size for customers', () => { expect(customerDetails({ size: 'L', colour: 'black' })).toBe('Black, size L'); });
});

describe('sign up', () => {
  const ok = { firstName: 'A', lastName: 'B', username: 'ab.cd', phone: '', email: 'a@b.co', password: 'long-enough' };
  const problem = (change: object) => SignupSchema.safeParse({ ...ok, ...change }).error?.issues[0]?.message;
  it('takes good values, phone is optional', () => { expect(problem({})).toBeUndefined(); });
  it('names each problem', () => {
    expect(problem({ username: 'a b' })).toBe('badUsername');
    expect(problem({ email: 'a' })).toBe('badEmail');
    expect(problem({ password: 'short' })).toBe('shortPassword');
    expect(problem({ username: 'Same-Name', password: 'same-name' })).toBe('passwordIsUsername');
    expect(ProfileSchema.safeParse({ firstName: '', lastName: 'B', phone: 'x' }).error?.issues.map((i) => i.message)).toEqual(['needThis', 'badPhone']);
  });
});

it('makes a PDF whose table points at its objects', async () => {
  const text = new TextDecoder('latin1').decode(await pdfOfJpeg(new Uint8Array([255, 216, 255, 217]), 100, 200).arrayBuffer());
  expect(text).toContain('/MediaBox [0 0 420 840]');
  const at = Number(/startxref\n(\d+)/.exec(text)![1]);
  expect(text.slice(at, at + 4)).toBe('xref');
  [...text.slice(at).matchAll(/^(\d{10}) 00000 n/gm)].forEach((m, i) => expect(text.slice(Number(m[1]))).toMatch(new RegExp(`^${i + 1} 0 obj`)));
});

it('keeps cart, checkout, account and orders behind a login', () => {
  for (const path of ['/cart', '/checkout', '/checkout/pay/x', '/account', '/orders/x/receipt']) { expect(mayOpen(path, null)).toBe(false); expect(mayOpen(path, 'CUSTOMER')).toBe(true); }
  for (const path of ['/', '/products', '/products/x', '/login', '/signup']) expect(mayOpen(path, null)).toBe(true);
});

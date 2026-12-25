import { describe, expect, test } from 'vitest';
import { homeOf, mainRole, mayOpen } from '@/lib/roles';

test('the highest role counts, since every account is also a CUSTOMER', () => {
  expect(mainRole(['CUSTOMER', 'default-roles-zleark', 'CASHIER'])).toBe('CASHIER');
  expect(mainRole(['CUSTOMER', 'SUPER_ADMIN'])).toBe('SUPER_ADMIN');
  expect(mainRole([])).toBe('CUSTOMER');
});
test.each([['CUSTOMER', '/'], ['CASHIER', '/staff/sell'], ['INVENTORY_CLERK', '/staff/stock'], ['STORE_MANAGER', '/admin'], ['ADMIN', '/admin'], ['SUPER_ADMIN', '/admin']] as const)(
  '%s starts at %s, and may open it', (role, home) => {
    expect(homeOf(role)).toBe(home);
    expect(mayOpen(home, role)).toBe(true);
  });
describe('pages a role may not open', () => {
  test.each([['/staff/sell', 'INVENTORY_CLERK'], ['/staff/stock/receive', 'CASHIER'], ['/staff/stock', 'CUSTOMER'], ['/admin', 'CASHIER'],
    ['/admin/staff/new', 'STORE_MANAGER'], ['/admin/products/new', 'STORE_MANAGER'], ['/checkout', null], ['/admin/orders', null]] as const)(
    '%s for %s', (path, role) => expect(mayOpen(path, role)).toBe(false));
  test('a path that only starts the same is not the staff area', () => expect(mayOpen('/staffing', null)).toBe(true));
});

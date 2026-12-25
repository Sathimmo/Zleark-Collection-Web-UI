import { expect, test } from 'vitest';
import { isLoggedOut } from '@/lib/logged-out';

test('only the login that was logged out is refused', () => {
  expect(isLoggedOut('a', 'a')).toBe(true);
  expect(isLoggedOut('b', 'a')).toBe(false);
  expect(isLoggedOut('a', undefined)).toBe(false);
  expect(isLoggedOut(undefined, undefined)).toBe(false);
  expect(isLoggedOut('', '')).toBe(false);
});

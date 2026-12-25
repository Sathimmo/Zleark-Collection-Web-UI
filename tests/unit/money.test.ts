import { expect, test } from 'vitest';
import { formatKhr, formatUsd } from '@/lib/money';

test.each([[89, '$89'], [80.1, '$80.10'], [-8.9, '-$8.90'], [1234.5, '$1,234.50'], [0, '$0'], [170.10000000000002, '$170.10']])('%d dollars', (n, text) => {
  expect(formatUsd(n)).toBe(text);
});
test('riel has no decimals', () => expect(formatKhr(697400)).toBe('KHR 697,400'));

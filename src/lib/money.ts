// Shows amounts from the backend. Never add, multiply or discount amounts in the browser.
const whole = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const cents = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** $89, $80.10, -$8.90: two decimals only when there are cents. */
export function formatUsd(amount: number): string {
  const abs = Math.abs(amount);
  const isWhole = Math.round(abs * 100) % 100 === 0;
  return `${amount < 0 ? '-' : ''}$${isWhole ? whole.format(abs) : cents.format(abs)}`;
}

/** KHR 697,400: riel has no decimals. */
export function formatKhr(amount: number): string {
  return `KHR ${whole.format(amount)}`;
}

export function formatMoney(amount: number, currency: 'USD' | 'KHR'): string {
  return currency === 'KHR' ? formatKhr(amount) : formatUsd(amount);
}

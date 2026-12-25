/** What the shop pages say about the one shop. From the Figma pages. */
export const SHOP = {
  address: 'No. 47, Street 278, BKK1, Phnom Penh',
  receiptAddress: 'No. 47, Street 278, Boeng Keng Kang 1, Phnom Penh',
  phone: '+855 12 486 739',
  province: 'Phnom Penh',
  directions: 'https://www.google.com/maps/search/?api=1&query=No.+47%2C+Street+278%2C+BKK1%2C+Phnom+Penh',
  /** Shown without a link until the address is filled in. */
  social: [{ name: 'Telegram', url: '' }, { name: 'Instagram', url: '' }, { name: 'Facebook', url: '' }],
} as const;

/** The three products of "One look. One tap." on the first page, by slug. */
export const LOOK = ['bomber-jacket', 'slim-stretch-chinos', 'minimal-leather-court-sneakers'] as const;

export const PRICE_RANGES = [
  { value: '0-50', min: 0, max: 50 }, { value: '50-100', min: 50, max: 100 }, { value: '100-200', min: 100, max: 200 }, { value: '200-', min: 200, max: Infinity },
] as const;
export const SORTS = { popular: 'RATING', newest: 'NEWEST', cheap: 'PRICE_ASC', expensive: 'PRICE_DESC' } as const;
export type SortName = keyof typeof SORTS;

/** Colors of the round samples. An unknown color name shows a gray sample with its name next to it. */
export const SWATCHES: Record<string, string> = {
  black: '#2a282b', brown: '#6b4530', white: '#ffffff', burgundy: '#7a2e35', olive: '#5c6142', navy: '#25304a', khaki: '#b79f70', grey: '#77787c', gray: '#77787c', tan: '#b07a41',
};

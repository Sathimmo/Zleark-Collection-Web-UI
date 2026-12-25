import type { OrderStep } from '@/features/checkout/types';
import type { Money } from '@/features/shop/types';

export type LatestOrder = { id: string; number: string; online: boolean; method: string; total: number; currency: Money; step: OrderStep };
export type DaySales = { day: string; inStore: number; online: number; total: number };
/** null: the service with this number did not answer. */
export type Today = { day: string; sales: number | null; inStore: number | null; online: number | null; orders: number | null; average: number | null; week: DaySales[];
  toPack: number | null; low: number | null; lowNames: string[]; ideas: number | null };

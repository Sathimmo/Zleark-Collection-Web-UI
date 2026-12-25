import type { Money } from '@/features/shop/types';

export const TABS = { pack: 'TO_PACK', way: 'ON_THE_WAY', done: 'DONE', refunds: 'REFUNDS' } as const;
export type Tab = keyof typeof TABS;
export type Step = 'TO_PACK' | 'PACKED' | 'ON_THE_WAY' | 'READY_FOR_PICKUP' | 'DONE' | 'REFUND_WAITING' | 'REFUND_APPROVED';
export type Refund = { id: string; reason: string; amount: number };
export type BoardOrder = { id: string; number: string; step: Step; delivery: boolean; method: string; total: number; currency: Money; refund: Refund | null };
export type Board = { counts: Record<Tab, number>; orders: BoardOrder[] };
export type OpenOrder = BoardOrder & {
  lines: { variantId: string; name: string; details: string; quantity: number; lineTotal: number }[]; discount: number; fee: number; province: string; name: string; phone: string; address: string;
};
/** What can be done next with an order. */
export const NEXT: Partial<Record<Step, 'pack' | 'send' | 'deliver'>> = { TO_PACK: 'pack', PACKED: 'send', ON_THE_WAY: 'deliver', READY_FOR_PICKUP: 'deliver' };

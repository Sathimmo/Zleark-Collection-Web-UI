import type { Discount, SellItem } from './types';

export type DiscountDraft = { type: Discount['type']; text: string };
export type TicketLine = { item: SellItem; quantity: number; discount: DiscountDraft | null };
/** {@code key} is the Idempotency-Key: the same ticket keeps it when the staff member tries again, a changed ticket gets a new one. */
export type Ticket = { lines: TicketLine[]; key: string };

export type TicketAction =
  | { type: 'add'; item: SellItem } | { type: 'quantity'; variantId: string; quantity: number }
  | { type: 'discount'; variantId: string; discount: DiscountDraft | null } | { type: 'remove'; variantId: string }
  | { type: 'clear' } | { type: 'load'; ticket: Ticket };

export const newKey = () => crypto.randomUUID();
export const emptyTicket = (): Ticket => ({ lines: [], key: newKey() });

export function ticketReducer(ticket: Ticket, action: TicketAction): Ticket {
  const change = (lines: TicketLine[]): Ticket => ({ lines, key: newKey() });
  const edit = (id: string, patch: Partial<TicketLine>) => change(ticket.lines.map((l) => (l.item.variantId === id ? { ...l, ...patch } : l)));
  switch (action.type) {
    case 'add': {
      const line = ticket.lines.find((l) => l.item.variantId === action.item.variantId);
      return line ? edit(action.item.variantId, { quantity: line.quantity + 1 })
        : change([...ticket.lines, { item: action.item, quantity: 1, discount: null }]);
    }
    case 'quantity': return edit(action.variantId, { quantity: action.quantity });
    case 'discount': return edit(action.variantId, { discount: action.discount });
    case 'remove': return change(ticket.lines.filter((l) => l.item.variantId !== action.variantId));
    case 'clear': return change([]);
    case 'load': return action.ticket;
  }
}

/** The number typed in the discount box, or null while it is empty or not a valid amount. */
export function parseDiscount(draft: DiscountDraft | null): Discount | null {
  if (!draft || !/^\d+([.,]\d{1,2})?$/.test(draft.text.trim())) return null;
  const value = Number(draft.text.trim().replace(',', '.'));
  return value > 0 && (draft.type === 'FIXED' || value <= 100) ? { type: draft.type, value } : null;
}

export const toInput = (ticket: Ticket) =>
  ticket.lines.map((l) => ({ variantId: l.item.variantId, quantity: l.quantity, discount: parseDiscount(l.discount) }));

'use client';
import { createContext, useContext, useEffect, useReducer, useRef, type Dispatch, type ReactNode } from 'react';
import { ticketReducer, emptyTicket, type Ticket, type TicketAction } from './ticket';

const Context = createContext<{ ticket: Ticket; dispatch: Dispatch<TicketAction>; base: string } | null>(null);
const STORE = 'zleerk-ticket';

/** Keeps the ticket while the staff member goes to the payment page and back, and after a reload of the tab. */
export function TicketProvider({ base, userId, children }: { base: string; userId: string; children: ReactNode }) {
  const [ticket, dispatch] = useReducer(ticketReducer, undefined, () => ({ ...emptyTicket(), key: '' }));
  const loaded = useRef(false);
  const store = `${STORE}:${userId}`;
  useEffect(() => {
    let saved: Ticket | null = null;
    try { saved = JSON.parse(sessionStorage.getItem(store) ?? 'null'); } catch { /* start empty */ }
    dispatch({ type: 'load', ticket: saved?.key ? saved : emptyTicket() });
  }, [store]);
  useEffect(() => {
    if (ticket.key) loaded.current = true;
    if (loaded.current) sessionStorage.setItem(store, JSON.stringify(ticket));
  }, [ticket, store]);
  return <Context value={{ ticket, dispatch, base }}>{children}</Context>;
}

export function useTicket() {
  const value = useContext(Context);
  if (!value) throw new Error('TicketProvider is missing');
  return value;
}

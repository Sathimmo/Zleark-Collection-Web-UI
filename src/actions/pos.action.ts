'use server';
import { z } from 'zod';
import { result } from '@/lib/result';
import { checkUser } from '@/lib/session';
import * as pos from '@/services/pos.service';

const Id = z.uuid();
const Method = z.enum(['KHQR', 'CASH']);
const Lines = z.array(z.object({
  variantId: Id,
  quantity: z.number().int().min(1).max(10_000),
  discount: z.object({ type: z.enum(['PERCENT', 'FIXED']), value: z.number().positive().multipleOf(0.01) }).nullish(),
})).min(1).max(200);
const Notes = z.object({ receivedUsd: z.number().min(0).max(1_000_000), receivedKhr: z.number().int().min(0).max(4_000_000_000) });

/** The backend checks the role again; this stops the call early. */
const seller = <T>(run: () => Promise<T>) => result(async () => { await checkUser('sell'); return run(); });

export async function scanAction(code: string) { return seller(() => pos.scan(z.string().trim().min(1).max(64).parse(code))); }
export async function searchAction(q: string) { return seller(() => pos.searchVariantIds(z.string().trim().min(1).max(100).parse(q))); }
export async function quoteAction(lines: z.input<typeof Lines>) { return seller(() => pos.quote(Lines.parse(lines))); }
export async function createSaleAction(key: string, lines: z.input<typeof Lines>, method: z.input<typeof Method>) {
  return seller(async () => {
    const wanted = Method.parse(method);
    const sale = await pos.createSale(Id.parse(key), Lines.parse(lines), wanted);
    // The same ticket was already started with the other way to pay: keep the sale, change only that.
    return sale.status === 'OPEN' && sale.paymentMethod !== wanted ? pos.changeMethod(sale.id, wanted) : sale;
  });
}
export async function startPaymentAction(id: string) { return seller(() => pos.startPayment(Id.parse(id))); }
export async function checkPaymentAction(id: string) { return seller(() => pos.checkPayment(Id.parse(id))); }
export async function changeMethodAction(id: string, method: z.input<typeof Method>) {
  return seller(() => pos.changeMethod(Id.parse(id), Method.parse(method)));
}
export async function quoteCashAction(id: string, notes: z.input<typeof Notes>) { return seller(() => pos.quoteCash(Id.parse(id), Notes.parse(notes))); }
export async function takeCashAction(id: string, notes: z.input<typeof Notes>) { return seller(() => pos.takeCash(Id.parse(id), Notes.parse(notes))); }

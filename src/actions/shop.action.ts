'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { result } from '@/lib/result';
import { checkUser } from '@/lib/session';
import * as cart from '@/services/cart.service';

const Id = z.uuid();
const Quantity = z.number().int().min(1).max(999);

/** Every change also refreshes the number in the header. */
const change = (run: () => Promise<unknown>) => result(async () => {
  await checkUser();
  await run();
  revalidatePath('/', 'layout');
});

export async function addToCartAction(variantIds: string[]) {
  return change(async () => { for (const id of z.array(Id).min(1).max(10).parse(variantIds)) await cart.addToCart(id, 1); });
}
export async function setQuantityAction(variantId: string, quantity: number) { return change(() => cart.setQuantity(Id.parse(variantId), Quantity.parse(quantity))); }
export async function removeFromCartAction(variantId: string) { return change(() => cart.removeFromCart(Id.parse(variantId))); }
export async function saveAction(variantId: string, saved: boolean) { return change(() => (saved ? cart.save(Id.parse(variantId)) : cart.unsave(Id.parse(variantId)))); }

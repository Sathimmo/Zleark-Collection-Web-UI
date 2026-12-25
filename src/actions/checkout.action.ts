'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { parseAddress } from '@/features/checkout/order';
import { ONLINE_METHODS } from '@/features/checkout/types';
import { ApiError } from '@/lib/api';
import { result } from '@/lib/result';
import { checkUser } from '@/lib/session';
import * as checkout from '@/services/checkout.service';

const Id = z.uuid();
const Coupon = z.string().trim().max(64).transform((c) => c || undefined);
const Method = z.enum(ONLINE_METHODS);
const Order = z.object({
  method: Method, coupon: Coupon,
  delivery: z.object({ name: z.string().trim().min(1).max(120), phone: z.string().trim().regex(/^\+?[0-9 ()-]{6,20}$/), address: z.string().trim().min(1).max(400) }).nullable(),
});

const customer = <T>(run: () => Promise<T>) => result(async () => { await checkUser(); return run(); });

export async function quoteAction(method: string, coupon: string, delivery: boolean, address: string) {
  return customer(async () => {
    const to = delivery ? parseAddress(z.string().max(400).parse(address), await checkout.provinces(), checkout.HOME_PROVINCE)?.province ?? checkout.HOME_PROVINCE : null;
    return checkout.quote(Method.parse(method), Coupon.parse(coupon), to);
  });
}

export async function placeOrderAction(key: string, input: z.input<typeof Order>) {
  return customer(async () => {
    const { method, coupon, delivery } = Order.parse(input);
    const address = delivery && parseAddress(delivery.address, await checkout.provinces(), checkout.HOME_PROVINCE);
    if (delivery && !address) throw new ApiError(422, 'ADDRESS_NOT_COMPLETE');
    const id = await checkout.placeOrder(Id.parse(key), { paymentMethod: method, couponCode: coupon,
      delivery: delivery && address ? { recipientName: delivery.name, phone: delivery.phone, ...address } : undefined });
    revalidatePath('/', 'layout');
    return id;
  });
}

export async function startOnlinePaymentAction(orderId: string) { return customer(() => checkout.startPayment(Id.parse(orderId))); }
export async function checkOnlinePaymentAction(orderId: string) { return customer(() => checkout.checkPayment(Id.parse(orderId))); }
export async function payAnotherWayAction(orderId: string) {
  return customer(async () => { await checkout.backToCart(Id.parse(orderId)); revalidatePath('/', 'layout'); });
}

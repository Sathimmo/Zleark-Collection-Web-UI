'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { StaffSchema } from '@/features/staff/schema';
import { result } from '@/lib/result';
import type { Permission } from '@/lib/roles';
import { checkUser } from '@/lib/session';
import * as orders from '@/services/orders.service';
import * as products from '@/services/products.service';
import * as staff from '@/services/staff.service';

const Id = z.uuid();
const Amount = z.number().positive().max(999_999_999).refine((n) => Math.abs(n * 100 - Math.round(n * 100)) < 1e-6);
const allowed = <T>(permission: Permission, run: () => Promise<T>) => result(async () => { await checkUser(permission); const done = await run(); revalidatePath('/admin', 'layout'); return done; });

export async function moveOrderAction(id: string, to: 'pack' | 'send' | 'deliver') {
  return allowed('seeOrders', async () => { await orders.moveOrder(Id.parse(id), z.enum(['pack', 'send', 'deliver']).parse(to)); });
}
export async function approveRefundAction(id: string) { return allowed('decideRefunds', async () => { await orders.approveRefund(Id.parse(id)); }); }
export async function refuseRefundAction(id: string, reason: string) {
  return allowed('decideRefunds', async () => { await orders.refuseRefund(Id.parse(id), z.string().trim().min(1).max(500).parse(reason)); });
}

export async function setPriceAction(variantIds: string[], price: number) {
  return allowed('setPrices', () => products.setPrice(z.array(Id).min(1).max(100).parse(variantIds), Amount.parse(price)));
}
export async function uploadPictureAction(form: FormData) {
  return allowed('addProducts', () => products.uploadPicture(z.instanceof(File).refine((f) => f.size > 0 && ['image/jpeg', 'image/png'].includes(f.type)).parse(form.get('file'))));
}
const NewProduct = z.object({
  name: z.string().trim().min(1).max(200), categoryId: Id, imageId: Id.nullable(), cost: Amount, price: Amount,
  sizes: z.array(z.object({ sku: z.string().regex(/^[A-Z0-9-]{3,64}$/), size: z.string().min(1).max(10), pieces: z.number().int().min(0).max(9_999) })).min(1).max(20),
});
export async function addProductAction(key: string, input: z.input<typeof NewProduct>) {
  return allowed('addProducts', () => products.addProduct(Id.parse(key), NewProduct.parse(input)));
}

/** true when the email to make a password was sent. */
export async function addStaffAction(input: z.input<typeof StaffSchema>) { return allowed('manageStaff', () => staff.addPerson(StaffSchema.parse(input))); }
const Edit = StaffSchema.omit({ email: true }).extend({ active: z.boolean() });
export async function editStaffAction(id: string, input: z.input<typeof Edit>) {
  return allowed('manageStaff', async () => { await staff.editPerson(Id.parse(id), Edit.parse(input)); });
}

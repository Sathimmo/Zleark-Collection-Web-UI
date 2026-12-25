import 'server-only';
import { notFound } from 'next/navigation';
import { ApiError } from '@/lib/api';
import { requireUser } from '@/lib/session';
import { getOrder } from '@/services/checkout.service';

/** An order of this customer, or the "not found" page. */
export async function loadOrder(id: string) {
  await requireUser();
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  return getOrder(id).catch((e) => { if (e instanceof ApiError && (e.status === 404 || e.status === 403)) notFound(); throw e; });
}

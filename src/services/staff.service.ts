import 'server-only';
import type { Person, StaffRole } from '@/features/staff/types';
import { api } from '@/lib/api';
import { listAll } from './page';

type Staff = { id: string; fullName: string; phone?: string | null; email?: string | null; role?: StaffRole | null; active: boolean; passwordEmailSent?: boolean };

/** Everybody who works here, the oldest account first. */
export async function people(): Promise<Person[]> {
  const list = await listAll<Staff>('/admin/staff', { sort: 'createdAt,asc' });
  return list.map((s) => ({ id: s.id, name: s.fullName, phone: s.phone ?? '', email: s.email ?? '', role: s.role ?? 'CASHIER', active: s.active }));
}
export const addPerson = async (body: { fullName: string; phone: string; email: string; role: StaffRole }) =>
  (await api<Staff>('/admin/staff', { method: 'POST', body })).passwordEmailSent !== false;
export const editPerson = (id: string, body: { fullName: string; phone: string; role: StaffRole; active: boolean }) => api(`/admin/staff/${id}`, { method: 'PUT', body });

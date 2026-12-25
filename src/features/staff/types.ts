import type { Role } from '@/lib/roles';

export const STAFF_ROLES = ['CASHIER', 'INVENTORY_CLERK', 'STORE_MANAGER', 'ADMIN', 'SUPER_ADMIN'] as const satisfies Role[];
export type StaffRole = (typeof STAFF_ROLES)[number];
export type Person = { id: string; name: string; phone: string; email: string; role: StaffRole; active: boolean };

const TOP: Role[] = ['ADMIN', 'SUPER_ADMIN'];
/** Only a super admin changes admins and super admins. The backend has the same rule. */
export const mayEdit = (me: Role, role: Role) => me === 'SUPER_ADMIN' || !TOP.includes(role);
/** The roles to choose from. Super admin is only there for somebody who already is one. */
export const rolesFor = (me: Role, now?: StaffRole): StaffRole[] => STAFF_ROLES.filter((r) => (r === 'SUPER_ADMIN' ? now === r : mayEdit(me, r)));

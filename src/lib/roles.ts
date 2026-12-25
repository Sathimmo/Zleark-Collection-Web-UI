export const ROLES = ['CUSTOMER', 'CASHIER', 'INVENTORY_CLERK', 'STORE_MANAGER', 'ADMIN', 'SUPER_ADMIN'] as const;
export type Role = (typeof ROLES)[number];
export type Area = 'shop' | 'staff' | 'admin';

/** Every account also has CUSTOMER in Keycloak, so the highest role counts. */
export function mainRole(roles: readonly string[]): Role {
  for (let i = ROLES.length - 1; i > 0; i--) {
    if (roles.includes(ROLES[i]!)) return ROLES[i]!;
  }
  return 'CUSTOMER';
}

export function areaOf(role: Role): Area {
  if (role === 'CUSTOMER') return 'shop';
  return role === 'CASHIER' || role === 'INVENTORY_CLERK' ? 'staff' : 'admin';
}

/** The same rules as @PreAuthorize in the backend. The backend checks again on every call. */
const ALLOWED = {
  sell: ['CASHIER', 'STORE_MANAGER', 'ADMIN', 'SUPER_ADMIN'],
  seeStock: ['CASHIER', 'INVENTORY_CLERK', 'STORE_MANAGER', 'ADMIN', 'SUPER_ADMIN'],
  editStock: ['INVENTORY_CLERK', 'STORE_MANAGER', 'ADMIN', 'SUPER_ADMIN'],
  seeReports: ['STORE_MANAGER', 'ADMIN', 'SUPER_ADMIN'],
  seeOrders: ['STORE_MANAGER', 'ADMIN', 'SUPER_ADMIN'],
  decideRefunds: ['ADMIN', 'SUPER_ADMIN'],
  setPrices: ['STORE_MANAGER', 'ADMIN', 'SUPER_ADMIN'],
  addProducts: ['ADMIN', 'SUPER_ADMIN'],
  manageStaff: ['ADMIN', 'SUPER_ADMIN'],
} satisfies Record<string, Role[]>;
export type Permission = keyof typeof ALLOWED;

export function can(role: Role, permission: Permission): boolean {
  return (ALLOWED[permission] as Role[]).includes(role);
}

/** The first page after login. */
export function homeOf(role: Role): string {
  if (role === 'INVENTORY_CLERK') return '/staff/stock';
  return { shop: '/', staff: '/staff/sell', admin: '/admin' }[areaOf(role)];
}

/** Which roles may open a path; null means everybody. */
export function mayOpen(path: string, role: Role | null): boolean {
  const under = (base: string) => path === base || path.startsWith(`${base}/`);
  if (under('/staff')) {
    if (!role || role === 'CUSTOMER') return false;
    if (under('/staff/sell')) return can(role, 'sell');
    if (path !== '/staff/stock' && under('/staff/stock')) return can(role, 'editStock');
    return true;
  }
  if (under('/admin')) {
    if (!role || areaOf(role) !== 'admin') return false;
    if (under('/admin/staff')) return can(role, 'manageStaff');
    if (under('/admin/products/new')) return can(role, 'addProducts');
    return true;
  }
  if (['/cart', '/checkout', '/account', '/orders'].some(under)) return role !== null;
  return true;
}

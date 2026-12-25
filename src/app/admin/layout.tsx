import { getTranslations } from 'next-intl/server';
import { HomeIcon, OrdersIcon, SellIcon, StaffIcon, StockIcon, TagIcon } from '@/components/icons';
import { SideNavLink } from '@/components/layout/side-nav';
import { WorkShell } from '@/components/layout/work-shell';
import { can } from '@/lib/roles';
import { requireUser } from '@/lib/session';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser('seeReports');
  const t = await getTranslations('nav');
  return (
    <WorkShell area={t('admin')} userName={user.name} nav={
      <>
        <SideNavLink href="/admin" exact icon={<HomeIcon />}>{t('home')}</SideNavLink>
        <SideNavLink href="/admin/orders" icon={<OrdersIcon />}>{t('orders')}</SideNavLink>
        <SideNavLink href="/admin/sell" icon={<SellIcon />}>{t('sell')}</SideNavLink>
        <SideNavLink href="/admin/stock" icon={<StockIcon />}>{t('stock')}</SideNavLink>
        <SideNavLink href="/admin/products" icon={<TagIcon />}>{t('products')}</SideNavLink>
        {can(user.role, 'manageStaff') && <SideNavLink href="/admin/staff" icon={<StaffIcon />}>{t('staff')}</SideNavLink>}
      </>
    }>{children}</WorkShell>
  );
}

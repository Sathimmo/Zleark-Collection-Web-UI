import { getTranslations } from 'next-intl/server';
import { SellIcon, StockIcon } from '@/components/icons';
import { SideNavLink } from '@/components/layout/side-nav';
import { WorkShell } from '@/components/layout/work-shell';
import { can } from '@/lib/roles';
import { requireUser } from '@/lib/session';

export default async function StaffLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser('seeStock');
  const t = await getTranslations('nav');
  return (
    <WorkShell area={t('staff')} userName={user.name} nav={
      <>
        {can(user.role, 'sell') && <SideNavLink href="/staff/sell" icon={<SellIcon />}>{t('sell')}</SideNavLink>}
        <SideNavLink href="/staff/stock" icon={<StockIcon />}>{t('stock')}</SideNavLink>
      </>
    }>{children}</WorkShell>
  );
}

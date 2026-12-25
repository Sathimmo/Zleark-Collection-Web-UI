import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { PageTitle } from '@/components/layout/page-title';
import { StaffForm } from '@/features/staff/staff-form';
import { rolesFor } from '@/features/staff/types';
import { requireUser } from '@/lib/session';

export const metadata: Metadata = { title: 'Add staff' };

export default async function AddStaffPage() {
  const user = await requireUser('manageStaff');
  const t = await getTranslations('staffPage');
  return <><PageTitle title={t('add')} text={t('addText')} back={{ href: '/admin/staff', label: t('back') }} /><StaffForm roles={rolesFor(user.role)} /></>;
}

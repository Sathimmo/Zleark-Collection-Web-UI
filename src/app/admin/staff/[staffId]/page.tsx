import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { PageTitle } from '@/components/layout/page-title';
import { StaffForm } from '@/features/staff/staff-form';
import { mayEdit, rolesFor } from '@/features/staff/types';
import { requireUser } from '@/lib/session';
import { people } from '@/services/staff.service';

export const metadata: Metadata = { title: 'Edit staff' };

export default async function EditStaffPage({ params }: { params: Promise<{ staffId: string }> }) {
  const user = await requireUser('manageStaff');
  const [t, staff, { staffId }] = await Promise.all([getTranslations('staffPage'), people(), params]);
  const person = staff.find((p) => p.id === staffId);
  if (!person) notFound();
  if (!mayEdit(user.role, person.role)) redirect('/admin/staff');
  return <><PageTitle title={t('editTitle')} text={t('editText')} back={{ href: '/admin/staff', label: t('back') }} /><StaffForm key={person.id} person={person} roles={rolesFor(user.role, person.role)} /></>;
}

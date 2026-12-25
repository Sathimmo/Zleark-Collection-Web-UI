import type { Metadata } from 'next';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { PageTitle } from '@/components/layout/page-title';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/states';
import { mayEdit } from '@/features/staff/types';
import { requireUser } from '@/lib/session';
import { cn } from '@/lib/utils';
import { people } from '@/services/staff.service';

export const metadata: Metadata = { title: 'Staff' };

export default async function StaffPage() {
  const user = await requireUser('manageStaff');
  const [t, staff] = await Promise.all([getTranslations('staffPage'), people()]);
  return (
    <>
      <PageTitle title={t('title')} text={t('text')} actions={<Button asChild size="action"><Link href="/admin/staff/new">{t('add')}</Link></Button>} />
      <div className="overflow-x-auto rounded-panel bg-panel px-5 py-[15px] lg:px-7">
        {!staff.length ? <EmptyState className="py-16" title={t('empty')} text={t('emptyText')} /> : (
          <table className="w-full xl:table-fixed max-xl:[&_:is(td,th):not(:first-child)]:px-1.5 text-left">
            <thead className="text-xs text-muted">
              <tr className="h-[50px] border-b border-line [&>th]:font-normal">
                <th scope="col" className="w-[15.1%] max-xl:w-[21%]">{t('name')}</th><th scope="col" className="w-[16%] max-xl:w-[20%]">{t('role')}</th><th scope="col">{t('canDo')}</th><th scope="col" className="w-[11%] max-xl:w-[14%]">{t('status')}</th><th scope="col" className="w-[10%] max-xl:w-[12%]"><span className="sr-only">{t('edit')}</span></th>
              </tr>
            </thead>
            <tbody>
              {staff.map((p) => (
                <tr key={p.id} className="h-[73px] border-b border-line last:border-0">
                  <th scope="row" className="pr-3">{p.name}</th><td className="font-bold">{t(`roles.${p.role}`)}</td><td className="pr-3 text-muted">{p.active ? t(`does.${p.role}`) : t('cannot')}</td>
                  <td className={cn('font-bold', p.active ? 'text-good' : 'text-bad')}>{p.active ? t('active') : t('off')}</td>
                  <td>{mayEdit(user.role, p.role) && <Button asChild size="xs" variant="outline"><Link href={`/admin/staff/${p.id}`} aria-label={t('editPerson', { name: p.name })}>{t('edit')}</Link></Button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}

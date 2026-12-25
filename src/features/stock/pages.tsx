import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { PageTitle } from '@/components/layout/page-title';
import { Button } from '@/components/ui/button';
import { can } from '@/lib/roles';
import { requireUser } from '@/lib/session';
import { stockRows } from '@/services/stock.service';
import { CountScreen } from './count-screen';
import { MoveScreen } from './move-screen';
import { ReceiveScreen } from './receive-screen';
import { StockScreen } from './stock-screen';

// The same pages for staff (/staff/stock) and admin (/admin/stock).
export async function StockPage({ base, show }: { base: string; show?: 'low' }) {
  const user = await requireUser('seeStock');
  const [t, rows] = await Promise.all([getTranslations('stock'), stockRows()]);
  const actions = can(user.role, 'editStock') && (
    <>
      <Button asChild size="action"><Link href={`${base}/receive`}>{t('receive')}</Link></Button>
      <Button asChild size="action" variant="outline"><Link href={`${base}/move`}>{t('move')}</Link></Button>
      <Button asChild size="action" variant="outline"><Link href={`${base}/count`}>{t('count')}</Link></Button>
    </>
  );
  return <><PageTitle title={t('title')} text={t('text')} actions={actions} /><StockScreen rows={rows} first={show} /></>;
}

const SCREENS = { receive: [ReceiveScreen, 'receiveText'], move: [MoveScreen, 'moveText'], count: [CountScreen, 'countText'] } as const;

export async function StockWorkPage({ base, work }: { base: string; work: keyof typeof SCREENS }) {
  const user = await requireUser('editStock');
  const [t, rows] = await Promise.all([getTranslations('stock'), stockRows()]);
  const [Screen, text] = SCREENS[work];
  return <><PageTitle title={t(work)} text={t(text)} back={{ href: base, label: t('back') }} /><Screen rows={rows} userId={user.id} /></>;
}

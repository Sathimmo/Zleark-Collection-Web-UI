import type { Metadata } from 'next';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { PageTitle } from '@/components/layout/page-title';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/states';
import { WeekChart } from '@/features/today/week-chart';
import { formatLongDay } from '@/lib/date';
import { formatMoney } from '@/lib/money';
import { requireUser } from '@/lib/session';
import { waitingRefunds, latestOrders } from '@/services/orders.service';
import { today } from '@/services/report.service';

export const metadata: Metadata = { title: 'Today' };

export default async function TodayPage() {
  await requireUser('seeReports');
  const [t, r, latest, refund] = await Promise.all([getTranslations('today'), today(), latestOrders().catch(() => null), waitingRefunds()]);
  const usd = (n: number | null) => (n === null ? '–' : formatMoney(n, 'USD'));
  const cards = [
    [t('sales'), usd(r.sales), t('salesText')], [t('inStore'), usd(r.inStore), t('inStoreText')], [t('online'), usd(r.online), t('onlineText')],
    [t('orders'), r.orders ?? '–', r.average ? t('average', { amount: usd(r.average) }) : t('noOrders')],
  ] as const;
  const needs = [
    { count: r.toPack, title: t('toPack', { count: r.toPack ?? 0 }), text: t('toPackText'), href: '/admin/orders', button: t('view') },
    { count: r.low, title: t('low', { count: r.low ?? 0 }), text: r.lowNames.length > 2 ? t('others', { names: r.lowNames.slice(0, 2).join(', '), count: r.lowNames.length - 2 }) : r.lowNames.join(t('and')), href: '/admin/stock?show=low', button: t('check') },
    { count: r.ideas, title: t('ideas', { count: r.ideas ?? 0 }), text: t('ideasText'), href: '/admin/products?ideas=1', button: t('review') },
    { count: refund?.count, title: t('refunds', { count: refund?.count ?? 0 }), text: refund ? `${refund.number}, ${usd(refund.amount)}` : '', href: '/admin/orders?tab=refunds', button: t('open') },
  ].filter((n) => n.count);
  const missing = [r.toPack, r.low, r.ideas, refund].includes(null);
  return (
    <>
      <PageTitle title={t('title')} text={formatLongDay(r.day)} actions={<Button asChild size="action" variant="outline"><a href="/api/reports/today" download>{t('download')}</a></Button>} />
      <dl className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {cards.map(([name, value, text]) => (
          <div key={name} className="flex flex-col rounded-[28px] bg-panel px-6 pt-[26px] pb-[26px]">
            <dt className="text-xs text-muted">{name}</dt><dd className="mt-px text-total leading-[1.2] font-bold tracking-[-0.02em]">{value}</dd><dd className="mt-0.5 text-xs text-muted">{text}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-7 grid gap-6 xl:grid-cols-[minmax(0,670fr)_minmax(0,473fr)]">
        <WeekChart week={r.week} today={r.day} />
        <section aria-labelledby="needs" className="rounded-panel bg-panel px-5 pt-[26px] pb-7 lg:px-7">
          <h2 id="needs" className="font-display text-heading font-bold">{t('needs')}</h2>
          {needs.length ? (
            <ul className="mt-[25px] space-y-[25px]">
              {needs.map((n) => (
                <li key={n.href} className="flex items-center justify-between gap-4">
                  <div className="min-w-0"><p className="font-bold">{n.title}</p><p className="mt-[3px] truncate text-xs text-muted">{n.text}</p></div>
                  <Button asChild size="xs" className="shrink-0 bg-white text-ink"><Link href={n.href} aria-label={`${n.button}: ${n.title}`}>{n.button}</Link></Button>
                </li>
              ))}
            </ul>
          ) : !missing && <EmptyState className="py-20" title={t('nothing')} text={t('nothingText')} />}
          {missing && <p className="mt-5 text-xs text-muted">{t('missing')}</p>}
        </section>
      </div>
      <section aria-labelledby="latest" className="mt-7 overflow-x-auto rounded-panel bg-panel px-5 pt-[26px] pb-2.5 lg:px-7">
        <h2 id="latest" className="font-display text-heading font-bold">{t('latest')}</h2>
        {!latest?.length ? <EmptyState title={latest ? t('noOrders') : t('missing')} /> : (
          <table className="mt-2.5 w-full xl:table-fixed max-xl:[&_:is(td,th):not(:first-child)]:px-1.5 text-left">
            <thead className="text-xs text-muted">
              <tr className="h-[50px] border-b border-line [&>th]:font-normal">
                <th scope="col" className="w-[23.1%]">{t('order')}</th><th scope="col" className="w-[20%]">{t('where')}</th><th scope="col" className="w-[24%]">{t('paidWith')}</th>
                <th scope="col" className="w-[11.900%] text-right">{t('total')}</th><th scope="col" className="pl-6">{t('status')}</th>
              </tr>
            </thead>
            <tbody>
              {latest.map((o) => (
                <tr key={o.id} className="h-[53px] border-b border-line last:border-0">
                  <th scope="row" className="whitespace-nowrap">{o.number}</th><td>{o.online ? t('online') : t('inStore')}</td><td>{t(`methods.${o.method as 'KHQR'}`)}</td><td className="text-right font-bold">{formatMoney(o.total, o.currency)}</td><td className="pl-6">{t(`steps.${o.step}`)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { PageTitle } from '@/components/layout/page-title';
import { EmptyState } from '@/components/ui/states';
import { OrderActions } from '@/features/orders/order-actions';
import { TABS, type Step, type Tab } from '@/features/orders/types';
import { formatMoney } from '@/lib/money';
import { can } from '@/lib/roles';
import { requireUser } from '@/lib/session';
import { cn } from '@/lib/utils';
import { board, openOrder } from '@/services/orders.service';

export const metadata: Metadata = { title: 'Orders' };
const COLOR: Partial<Record<Step, string>> = { PACKED: 'text-low', DONE: 'text-good', REFUND_WAITING: 'text-bad' };

export default async function OrdersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser('seeOrders');
  const query = await searchParams;
  const tab = (typeof query.tab === 'string' && query.tab in TABS ? query.tab : 'pack') as Tab;
  const [t, { counts, orders }] = await Promise.all([getTranslations('orders'), board(tab)]);
  const chosen = orders.find((o) => o.id === query.order) ?? orders[0];
  const open = chosen && (await openOrder(chosen));
  return (
    <>
      <PageTitle title={t('title')} text={t('text')} />
      <nav aria-label={t('title')}>
        <ul className="flex flex-wrap gap-2">
          {(Object.keys(TABS) as Tab[]).map((x) => <li key={x}><Link href={x === 'pack' ? '/admin/orders' : `/admin/orders?tab=${x}`} aria-current={x === tab ? 'page' : undefined} className={cn('flex h-[46px] items-center rounded-full px-5 font-bold', x === tab ? 'bg-ink text-white' : 'bg-panel')}>{t(`tabs.${x}`, { count: counts[x] })}</Link></li>)}
        </ul>
      </nav>
      <div className="mt-7 grid items-start gap-6 xl:grid-cols-[minmax(0,686fr)_minmax(0,457fr)]">
        <div className="overflow-x-auto rounded-panel bg-panel px-5 py-[15px] lg:px-7">
          {!orders.length ? <EmptyState className="py-16" title={t(`empty.${tab}`)} /> : (
            <table className="w-full xl:table-fixed max-xl:[&_:is(td,th):not(:first-child)]:px-1.5 text-left">
              <thead className="text-xs text-muted">
                <tr className="h-[50px] border-b border-line [&>th]:font-normal">
                  <th scope="col" className="w-[27%]">{t('order')}</th><th scope="col" className="w-[18%]">{t('paidWith')}</th><th scope="col" className="w-[12%] text-right">{t('total')}</th>
                  <th scope="col" className="pl-6">{t('status')}</th><th scope="col" className="w-[21%]"><span className="sr-only">{t('open')}</span></th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} className="h-[74px] border-b border-line last:border-0">
                    <th scope="row"><span className="block whitespace-nowrap">{o.number}</span><span className="mt-[3px] block text-xs font-normal text-muted">{o.delivery ? t('delivery') : t('pickup')}</span></th>
                    <td>{t(`methods.${o.method as 'KHQR'}`)}</td><td className="text-right font-bold">{formatMoney(o.total, o.currency)}</td><td className={cn('pl-6 font-bold', COLOR[o.step])}>{t(`steps.${o.step}`)}</td>
                    <td><Link href={`/admin/orders?${new URLSearchParams({ ...(tab !== 'pack' && { tab }), order: o.id })}`} scroll={false} aria-current={o === chosen ? 'true' : undefined} aria-label={o === chosen ? `${t('openNow')}, ${o.number}` : t('openOrder', { number: o.number })}
                      className={cn('ml-auto flex h-11 w-[94px] xl:mr-3 xl:w-[115px] items-center justify-center rounded-full font-bold', o === chosen ? 'bg-ink text-white' : 'bg-white')}>{o === chosen ? t('openNow') : t('open')}</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        {open && (
          <section aria-labelledby="open-order" className="rounded-panel bg-panel px-5 pt-[26px] pb-7 lg:px-7">
            <div className="flex items-center justify-between gap-4"><h2 id="open-order" className="font-display text-heading font-bold">{open.number}</h2><p className={cn('font-bold', COLOR[open.step])}>{t(`steps.${open.step}`)}</p></div>
            <ul className="mt-[22px] space-y-[22px] border-b border-line pb-[23px]">
              {open.lines.map((l) => <Line key={l.variantId} name={l.quantity > 1 ? `${l.quantity} x ${l.name}` : l.name} text={l.details} amount={formatMoney(l.lineTotal, open.currency)} />)}
              {open.delivery && <Line name={t('delivery')} text={open.province} amount={formatMoney(open.fee, open.currency)} />}
            </ul>
            <p className="mt-[15px] flex items-center justify-between font-bold">{t('total')}<span className="text-[34px] leading-[1.25] tracking-[-0.02em]">{formatMoney(open.total, open.currency)}</span></p>
            <div className="mt-[18px] mb-5 rounded-[20px] bg-white px-[18px] py-[22px]">
              {open.delivery ? <><p className="font-bold">{open.name}</p><p className="mt-1 text-xs leading-[21px] text-muted">{open.phone}<br />{open.address}</p></>
                : <><p className="font-bold">{t('pickup')}</p><p className="mt-1 text-xs leading-[21px] text-muted">{t('pickupText')}</p></>}
            </div>
            {open.refund && <div className="mb-5 rounded-[20px] bg-white px-[18px] py-[18px]"><p className="font-bold">{t('refundWhy')}</p><p className="mt-1 text-xs leading-[21px] text-muted">{open.refund.reason}</p></div>}
            <OrderActions key={`${open.id}-${open.step}`} order={open} amount={formatMoney(open.refund?.amount ?? 0, open.currency)} mayDecide={can(user.role, 'decideRefunds')} />
          </section>
        )}
      </div>
    </>
  );
}

function Line({ name, text, amount }: { name: string; text: string; amount: string }) {
  return <li className="flex items-center justify-between gap-4"><div className="min-w-0"><p className="font-bold">{name}</p><p className="mt-[3px] text-xs text-muted">{text}</p></div><p className="font-bold">{amount}</p></li>;
}

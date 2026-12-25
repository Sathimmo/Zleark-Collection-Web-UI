import { useTranslations } from 'next-intl';
import { formatWeekday } from '@/lib/date';
import { formatMoney } from '@/lib/money';
import type { DaySales } from './types';

const HIGH = 240; // px of the best day, as in Figma

export function WeekChart({ week, today }: { week: DaySales[]; today: string }) {
  const t = useTranslations('today');
  const best = Math.max(...week.map((d) => d.total), 1);
  const px = (n: number) => Math.round((n / best) * HIGH);
  return (
    <section aria-labelledby="week" className="rounded-panel bg-panel px-5 pt-[26px] pb-[30px] lg:px-7">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="week" className="font-display text-heading font-bold">{t('week')}</h2>
        <ul className="flex gap-5 text-xs"><li className="flex items-center gap-2"><i aria-hidden className="size-3.5 rounded-[4px] bg-bar" />{t('online')}</li><li className="flex items-center gap-2"><i aria-hidden className="size-3.5 rounded-[4px] bg-ink" />{t('inStore')}</li></ul>
      </div>
      <ol className="mt-[31px] flex justify-between gap-2 px-[3px] lg:gap-[17px]">
        {week.map((d) => (
          <li key={d.day} className="flex min-w-0 flex-1 flex-col text-center">
            <div className="flex flex-col justify-end" style={{ height: HIGH + 26 }}>
              <p className="mb-[9px] text-xs font-bold"><span className="sr-only">{t('total')}: </span>{formatMoney(d.total, 'USD')}</p>
              {d.online > 0 && <div title={`${t('online')}: ${formatMoney(d.online, 'USD')}`} className="mb-[3px] rounded-t-[9px] rounded-b-[3px] bg-bar" style={{ height: Math.max(px(d.online), 3) }} />}
              {d.inStore > 0 && <div title={`${t('inStore')}: ${formatMoney(d.inStore, 'USD')}`} className={d.online > 0 ? 'rounded-t-[3px] rounded-b-[9px] bg-ink' : 'rounded-[9px] bg-ink'} style={{ height: Math.max(px(d.inStore), 3) }} />}
              {d.total === 0 && <div className="h-[3px] rounded-full bg-line" />}
              <p className="sr-only">{t('online')}: {formatMoney(d.online, 'USD')}, {t('inStore')}: {formatMoney(d.inStore, 'USD')}</p>
            </div>
            <p className="mt-2.5 text-xs text-muted">{d.day === today ? t('title') : formatWeekday(d.day)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

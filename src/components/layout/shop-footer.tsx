import { getTranslations } from 'next-intl/server';
import { Button } from '@/components/ui/button';
import { SHOP } from '@/constants/shop';

export async function ShopFooter() {
  const t = await getTranslations('shop');
  return (
    <footer id="visit" className="mx-auto mt-16 max-w-[1440px] scroll-mt-6 px-4 pb-6 lg:mt-22 lg:px-6">
      <div className="rounded-panel bg-panel px-6 py-10 lg:px-14 lg:pt-[58px] lg:pb-[49px]">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <h2 className="font-display text-[40px] leading-[1.04] font-extrabold tracking-[-0.03em] lg:text-display">{t('comeTry')}</h2>
          <Button asChild size="shop"><a href={SHOP.directions} target="_blank" rel="noopener noreferrer">{t('directions')}</a></Button>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 text-xs text-faint lg:mt-[45px]">
          <p>{t('addressLine', { address: SHOP.address })}</p>
          <ul className="flex gap-3.5 font-medium text-ink">
            {SHOP.social.map((s) => <li key={s.name}>{s.url ? <a href={s.url} target="_blank" rel="noopener noreferrer">{s.name}</a> : s.name}</li>)}
          </ul>
          <p>{t('payWith')}</p>
        </div>
      </div>
    </footer>
  );
}

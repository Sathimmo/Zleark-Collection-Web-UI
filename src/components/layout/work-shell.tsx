import type { ReactNode } from 'react';
import { getTranslations } from 'next-intl/server';
import { logoutAction } from '@/actions/auth.action';

/** The frame of the staff and admin pages: side menu on the left, page on the right. */
export async function WorkShell({ area, userName, nav, children }: { area: string; userName: string; nav: ReactNode; children: ReactNode }) {
  const t = await getTranslations('nav');
  return (
    <div className="mx-auto grid min-h-dvh max-w-[1440px] grid-cols-[168px_minmax(0,1fr)] gap-4 p-4 lg:grid-cols-[200.6px_minmax(0,1fr)] lg:gap-6 lg:p-6">
      <aside className="flex flex-col rounded-panel bg-panel px-4 pt-[25px] pb-[49px]">
        <div className="px-3">
          <p className="font-display text-heading font-bold">{t('brand')}</p>
          <p className="mt-1 text-sm text-muted">{area}</p>
        </div>
        <nav aria-label={area} className="mt-[27px] flex flex-col gap-1.5">{nav}</nav>
        <div className="mt-auto pt-10 pl-[18px]">
          <p className="text-sm font-bold">{userName}</p>
          <form action={logoutAction}><button type="submit" className="mt-3.5 text-sm underline underline-offset-2">{t('logOut')}</button></form>
        </div>
      </aside>
      <main id="main" className="min-w-0 pb-8">{children}</main>
    </div>
  );
}

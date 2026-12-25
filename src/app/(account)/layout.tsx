import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { LogOutButton } from '@/features/account/log-out-button';

/** Only the brand; "Log out" shows on My account and not on the receipt, like in Figma. */
export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const t = await getTranslations('nav');
  return (
    <>
      <header className="mx-auto flex h-23 max-w-[1440px] items-center justify-between px-4 lg:px-12 [&:has(form)]:h-28 print:hidden">
        <Link href="/" className="font-display text-[28px] font-bold">{t('brand')}</Link>
        <LogOutButton />
      </header>
      {children}
    </>
  );
}

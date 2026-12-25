import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { LoginForm } from '@/features/auth/login-form';

export const metadata: Metadata = { title: 'Log in' };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const [t, nav, { next }] = await Promise.all([getTranslations('login'), getTranslations('nav'), searchParams]);
  return (
    <main className="mx-auto grid min-h-dvh max-w-[1440px] p-4 md:grid-cols-2 lg:p-6">
      <section className="relative hidden flex-col justify-between rounded-panel bg-panel p-10 md:flex">
        <Link href="/" className="font-display text-[28px] font-bold">{nav('brand')}</Link>
        <div className="relative mx-auto w-full max-w-[480px]" aria-hidden>
          <Image src="/images/biker-jacket.svg" alt="" width={300} height={283} priority unoptimized className="-rotate-[5deg]" />
          <Image src="/images/sneaker-burgundy.svg" alt="" width={240} height={130} priority unoptimized className="absolute top-[205px] left-[235px] -rotate-[8deg]" />
        </div>
        <p className="max-w-[380px] leading-normal text-muted">{t('side')}</p>
      </section>
      <section className="flex items-center justify-center px-2 py-10"><LoginForm next={typeof next === 'string' ? next : undefined} /></section>
    </main>
  );
}

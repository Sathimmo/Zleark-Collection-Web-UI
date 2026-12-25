import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { SignupForm } from '@/features/account/signup-form';

export const metadata: Metadata = { title: 'Create an account' };

export default async function SignupPage() {
  const [t, nav] = await Promise.all([getTranslations('account'), getTranslations('nav')]);
  return (
    <main className="mx-auto grid min-h-dvh max-w-[1440px] p-4 md:grid-cols-2 md:gap-6 lg:p-6">
      <section className="flex items-center justify-center px-2 py-10"><SignupForm /></section>
      <section className="relative hidden flex-col justify-between rounded-panel bg-panel p-10 md:flex">
        <Link href="/" className="font-display text-[28px] font-bold">{nav('brand')}</Link>
        <div className="relative mx-auto h-[420px] w-full max-w-[480px]" aria-hidden>
          <Image src="/images/khaki-trousers.svg" alt="" width={159} height={289} priority unoptimized className="absolute top-[55px] left-[320px] rotate-[8deg]" />
          <Image src="/images/bomber-jacket.svg" alt="" width={284} height={262} priority unoptimized className="absolute top-[54px] left-[14px] -rotate-[5deg]" />
        </div>
        <p className="max-w-[380px] leading-normal text-muted">{t('side')}</p>
      </section>
    </main>
  );
}

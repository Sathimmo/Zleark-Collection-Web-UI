'use client';
import { useTranslations } from 'next-intl';
import { usePathname } from 'next/navigation';
import { logoutAction } from '@/actions/auth.action';
import { Button } from '@/components/ui/button';

export function LogOutButton() {
  const t = useTranslations('nav');
  if (usePathname() !== '/account') return null;
  return <form action={logoutAction}><Button type="submit" size="sm" variant="outline" className="px-6">{t('logOut')}</Button></form>;
}

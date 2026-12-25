'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function SideNavLink({ href, icon, children, exact }: { href: string; icon: ReactNode; children: ReactNode; exact?: boolean }) {
  const path = usePathname();
  const active = path === href || (!exact && path.startsWith(`${href}/`));
  return (
    <Link href={href} aria-current={active ? 'page' : undefined}
      className={cn('flex h-12 items-center gap-3 rounded-full pl-5 font-bold', active && 'bg-ink text-white')}>
      {icon}{children}
    </Link>
  );
}

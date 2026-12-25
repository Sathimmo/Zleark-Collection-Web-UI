import Link from 'next/link';
import type { ReactNode } from 'react';

type Props = { title: string; text?: string; back?: { href: string; label: string }; actions?: ReactNode };

export function PageTitle({ title, text, back, actions }: Props) {
  const heading = (
    <>
      {back && <Link href={back.href} className="mb-2 inline-block underline underline-offset-2">{back.label}</Link>}
      <h1 className="font-display text-title font-bold">{title}</h1>
      {text && <p className={back ? 'mt-2.5 text-muted' : 'mt-[9px] leading-[23px] text-muted'}>{text}</p>}
    </>
  );
  return (
    <header className={back ? 'mb-7 pt-6' : 'mb-7 pt-1.5'}>
      {actions ? <div className="flex flex-wrap items-end justify-between gap-4"><div>{heading}</div><div className="flex flex-wrap gap-2">{actions}</div></div> : heading}
    </header>
  );
}

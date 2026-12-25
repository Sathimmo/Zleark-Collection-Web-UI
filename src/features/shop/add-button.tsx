'use client';
import { useTranslations } from 'next-intl';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useTransition, type ReactNode } from 'react';
import { addToCartAction } from '@/actions/shop.action';
import { ErrorText } from '@/components/ui/states';
import { useErrorText } from '@/hooks/use-error-text';

type Props = { variantIds: string[]; to?: string; label?: string; disabled?: boolean; className?: string; children: ReactNode };

/** Puts products in the cart. A guest logs in first and comes back to this page. */
export function AddButton({ variantIds, to, label, disabled, className, children }: Props) {
  const t = useTranslations('shop');
  const errorText = useErrorText();
  const router = useRouter();
  const path = usePathname();
  const [busy, start] = useTransition();
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const add = () => start(async () => {
    setError(null); setDone(false);
    const added = await addToCartAction(variantIds);
    if (added.ok) { if (to) router.push(to); else setDone(true); }
    else if (added.code === 'SESSION_ENDED' || added.code === 'UNAUTHORIZED') router.push(`/login?next=${encodeURIComponent(path)}`);
    else setError(errorText(added.code));
  });
  return (
    <>
      <button type="button" onClick={add} disabled={disabled || busy} aria-label={label} className={className}>{children}</button>
      <span role="status" className="sr-only">{done ? t('added') : ''}</span>
      {error && <ErrorText className="basis-full">{error}</ErrorText>}
    </>
  );
}

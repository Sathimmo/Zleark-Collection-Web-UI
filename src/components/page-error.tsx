'use client';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';

export function PageError({ retry, reset }: { error: Error; retry?: () => void; reset?: () => void }) {
  const t = useTranslations('common');
  return (
    <div role="alert" className="mx-auto max-w-md py-24 text-center">
      <h1 className="font-display text-heading font-bold">{t('errorTitle')}</h1>
      <p className="mt-2 mb-6 text-muted">{t('errorText')}</p>
      <Button size="sm" onClick={() => (retry ?? reset ?? (() => location.reload()))()}>{t('tryAgain')}</Button>
    </div>
  );
}

'use client';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useTicket } from './ticket-provider';
import type { Sale } from './types';

export function PaidActions({ sale }: { sale: Sale }) {
  const t = useTranslations('payment');
  const { base } = useTicket();
  return (
    <>
      <Button asChild size="md" className="mt-5"><Link href={base}>{t('newSale')}</Link></Button>
      <Button asChild size="md" variant="outline" className="mt-5">
        <a href={`/api/receipts/${sale.id}`} target="_blank" rel="noopener">{t('printReceipt')}</a>
      </Button>
    </>
  );
}

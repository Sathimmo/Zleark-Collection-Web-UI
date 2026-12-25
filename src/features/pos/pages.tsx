import { notFound, redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { PageTitle } from '@/components/layout/page-title';
import { ApiError } from '@/lib/api';
import { requireUser } from '@/lib/session';
import * as pos from '@/services/pos.service';
import { CashScreen } from './cash-screen';
import { KhqrScreen } from './khqr-screen';
import { SellScreen } from './sell-screen';
import type { Sale } from './types';

// The same three pages for staff and for admin.
export async function SellPage() {
  await requireUser('sell');
  const [t, catalog] = await Promise.all([getTranslations('sell'), pos.sellCatalog()]);
  return <><PageTitle title={t('title')} /><SellScreen {...catalog} /></>;
}

async function openSale(id: string, method: 'KHQR' | 'CASH', base: string): Promise<Sale> {
  await requireUser('sell');
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const sale = await pos.getSale(id).catch((e) => {
    if (e instanceof ApiError && (e.status === 404 || e.status === 403)) notFound();
    throw e;
  });
  if (sale.paymentMethod !== method) redirect(`${base}/${sale.paymentMethod === 'KHQR' ? 'khqr' : 'cash'}/${id}`);
  return sale;
}

/** The riel total comes from the backend, by asking what the total is worth in notes. */
async function rielTotal(sale: Sale): Promise<number | null> {
  if (sale.status !== 'OPEN' || sale.currency !== 'USD' || sale.total <= 0) return null;
  return (await pos.quoteCash(sale.id, { receivedUsd: sale.total, receivedKhr: 0 }).catch(() => null))?.valueKhr ?? null;
}

export async function KhqrPage({ saleId, base }: { saleId: string; base: string }) {
  const [t, sale] = await Promise.all([getTranslations('payment'), openSale(saleId, 'KHQR', base)]);
  const [sizes, totalKhr] = await Promise.all([pos.saleSizes(sale), rielTotal(sale)]);
  return <><PageTitle title={t('khqrTitle')} text={t('khqrText')} back={{ href: base, label: t('back') }} /><KhqrScreen sale={sale} sizes={sizes} totalKhr={totalKhr} /></>;
}

export async function CashPage({ saleId, base }: { saleId: string; base: string }) {
  const [t, sale] = await Promise.all([getTranslations('payment'), openSale(saleId, 'CASH', base)]);
  const [sizes, totalKhr] = await Promise.all([pos.saleSizes(sale), rielTotal(sale)]);
  return <><PageTitle title={t('cashTitle')} text={t('cashText')} back={{ href: base, label: t('back') }} /><CashScreen sale={sale} sizes={sizes} totalKhr={totalKhr} /></>;
}

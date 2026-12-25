import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { PageTitle } from '@/components/layout/page-title';
import { EmptyState } from '@/components/ui/states';
import { AddScreen } from '@/features/products/add-screen';
import { requireUser } from '@/lib/session';
import { categoriesForNew } from '@/services/products.service';
import { khrPerUsd } from '@/services/shop.service';

export const metadata: Metadata = { title: 'Add product' };

export default async function AddProductPage() {
  await requireUser('addProducts');
  const [t, categories, rate] = await Promise.all([getTranslations('products'), categoriesForNew(), khrPerUsd()]);
  return (
    <>
      <PageTitle title={t('addTitle')} text={t('addText')} back={{ href: '/admin/products', label: t('back') }} />
      {categories.length ? <AddScreen categories={categories} khrPerUsd={rate} /> : <EmptyState title={t('noCategories')} />}
    </>
  );
}

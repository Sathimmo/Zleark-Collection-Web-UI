import { CashPage } from '@/features/pos/pages';

export const metadata = { title: 'Cash payment' };

export default async function Page({ params }: { params: Promise<{ saleId: string }> }) {
  return <CashPage saleId={(await params).saleId} base="/admin/sell" />;
}

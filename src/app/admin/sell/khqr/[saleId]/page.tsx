import { KhqrPage } from '@/features/pos/pages';

export const metadata = { title: 'KHQR payment' };

export default async function Page({ params }: { params: Promise<{ saleId: string }> }) {
  return <KhqrPage saleId={(await params).saleId} base="/admin/sell" />;
}

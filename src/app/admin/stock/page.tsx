import { StockPage } from '@/features/stock/pages';

export const metadata = { title: 'Stock' };

export default async function Page({ searchParams }: { searchParams: Promise<{ show?: string | string[] }> }) {
  return <StockPage base="/admin/stock" show={(await searchParams).show === 'low' ? 'low' : undefined} />;
}

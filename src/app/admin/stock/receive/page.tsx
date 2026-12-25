import { StockWorkPage } from '@/features/stock/pages';

export const metadata = { title: 'Receive goods' };

export default function Page() { return <StockWorkPage base="/admin/stock" work="receive" />; }

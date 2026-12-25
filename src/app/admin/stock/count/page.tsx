import { StockWorkPage } from '@/features/stock/pages';

export const metadata = { title: 'Count stock' };

export default function Page() { return <StockWorkPage base="/admin/stock" work="count" />; }

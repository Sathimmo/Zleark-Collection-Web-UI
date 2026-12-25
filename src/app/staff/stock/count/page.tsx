import { StockWorkPage } from '@/features/stock/pages';

export const metadata = { title: 'Count stock' };

export default function Page() { return <StockWorkPage base="/staff/stock" work="count" />; }

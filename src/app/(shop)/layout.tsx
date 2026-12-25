import { ShopHeader } from '@/components/layout/shop-header';

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return <><ShopHeader />{children}</>;
}

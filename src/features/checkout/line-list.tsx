import { ProductImage } from '@/components/product-image';
import { formatMoney } from '@/lib/money';

type Line = { variantId: string; name: string; details: string; imageId: string | null; quantity: number; lineTotal: number | null };

/** Picture, name and price of what is bought: checkout and "Payment received". */
export function LineList({ lines, currency, className }: { lines: Line[]; currency: 'USD' | 'KHR'; className?: string }) {
  return (
    <ul className={className}>
      {lines.map((l) => (
        <li key={l.variantId} className="flex items-center gap-4">
          <div className="flex size-[84px] shrink-0 items-center justify-center rounded-[22px] bg-white"><ProductImage imageId={l.imageId} className="size-[72%]" /></div>
          <div className="min-w-0 flex-1 text-sm"><p className="font-semibold">{l.quantity > 1 ? `${l.quantity} x ${l.name}` : l.name}</p><p className="mt-[5px] text-xs text-faint">{l.details}</p></div>
          <p className="text-sm font-semibold">{l.lineTotal != null ? formatMoney(l.lineTotal, currency) : '–'}</p>
        </li>
      ))}
    </ul>
  );
}

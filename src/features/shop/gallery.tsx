'use client';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { ProductImage } from '@/components/product-image';
import { cn } from '@/lib/utils';

export function Gallery({ name, imageIds }: { name: string; imageIds: string[] }) {
  const t = useTranslations('shop');
  const [at, setAt] = useState(0);
  return (
    <div>
      <div className="flex aspect-square min-h-0 items-center justify-center rounded-panel bg-panel md:aspect-auto md:h-[600px]"><ProductImage imageId={imageIds[at] ?? null} alt={name} className="size-[65%]" /></div>
      {imageIds.length > 1 && (
        <ul className="mt-4 grid grid-cols-4 gap-2 md:gap-4">
          {imageIds.map((id, i) => (
            <li key={id}>
              <button type="button" aria-label={t('picture', { number: i + 1 })} aria-pressed={i === at} onClick={() => setAt(i)}
                className={cn('flex h-20 w-full items-center justify-center rounded-[22px] bg-panel md:h-[150px]', i === at && 'ring-2 ring-ink ring-inset')}>
                <ProductImage imageId={id} className="size-[62%]" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

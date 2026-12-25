import { cn } from '@/lib/utils';

/** The picture comes through our own server. Without a picture the space stays, so rows keep their size. */
export function ProductImage({ imageId, alt = '', className }: { imageId: string | null; alt?: string; className?: string }) {
  if (!imageId) return <div aria-hidden className={cn('object-contain', className)} />;
  // eslint-disable-next-line @next/next/no-img-element -- already resized by media-service
  return <img src={`/api/media/${imageId}`} alt={alt} loading="lazy" decoding="async" className={cn('object-contain', className)} />;
}

import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Our own text sizes, so that "text-heading" and "text-muted" are not seen as the same thing.
const merge = extendTailwindMerge({
  extend: { classGroups: { 'font-size': [{ text: ['heading', 'total', 'title', 'display', 'section'] }], rounded: [{ rounded: ['field', 'card', 'panel'] }] } },
});

export function cn(...inputs: ClassValue[]) {
  return merge(clsx(inputs));
}

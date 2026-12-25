import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-full font-bold whitespace-nowrap transition-opacity hover:opacity-85 disabled:opacity-40',
  {
    variants: {
      variant: {
        primary: 'bg-ink text-white',
        outline: 'bg-white text-ink ring-1 ring-ink',
        soft: 'bg-panel text-ink',
        text: 'text-ink',
      },
      size: { lg: 'h-16 w-full px-6', md: 'h-15 w-full px-6', action: 'h-13 px-[25px]', shop: 'h-[54px] px-[30px] text-sm font-semibold', shopWide: 'h-15 w-full px-6 text-sm font-semibold', sm: 'h-12 px-[22px]', xs: 'h-11 px-5', bare: '' },
    },
    defaultVariants: { variant: 'primary', size: 'lg' },
  },
);

type Props = ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean };

export function Button({ className, variant, size, asChild, type = 'button', ...props }: Props) {
  const Comp = asChild ? Slot.Root : 'button';
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...(!asChild && { type })} {...props} />;
}

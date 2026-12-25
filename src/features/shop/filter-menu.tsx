'use client';
import { DropdownMenu } from 'radix-ui';
import { useTranslations } from 'next-intl';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { CheckIcon, ChevronIcon } from '@/components/icons';

type Props = { name: string; label: string; options: { value: string; label: string }[]; value: string; /** Sort always has a value; a filter can be taken off. */ fixed?: boolean };

export function FilterMenu({ name, label, options, value, fixed }: Props) {
  const t = useTranslations('shop');
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const pick = (next: string) => {
    const query = new URLSearchParams(params);
    if (next) query.set(name, next); else query.delete(name);
    router.push(`${path}?${query}`, { scroll: false });
  };
  const chosen = options.find((o) => o.value === value);
  const item = 'flex cursor-pointer items-center justify-between gap-6 rounded-field px-4 py-2.5 outline-none data-highlighted:bg-panel';
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger disabled={!options.length} aria-label={chosen ? `${label}: ${chosen.label}` : label}
        className="flex h-12 items-center gap-2.5 rounded-full pr-4 pl-5 text-sm font-semibold ring-[1.2px] ring-ink ring-inset disabled:opacity-40">
        {chosen?.label ?? label}<ChevronIcon className="size-[17px]" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" sideOffset={8} className="z-20 max-h-[340px] min-w-[180px] overflow-y-auto rounded-card border border-line bg-white p-2 text-sm">
          <DropdownMenu.RadioGroup value={value} onValueChange={pick}>
            {!fixed && <DropdownMenu.RadioItem value="" className={item}>{t('any')}</DropdownMenu.RadioItem>}
            {options.map((o) => (
              <DropdownMenu.RadioItem key={o.value} value={o.value} className={item}>{o.label}<DropdownMenu.ItemIndicator><CheckIcon className="size-4" /></DropdownMenu.ItemIndicator></DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { SearchIcon } from '@/components/icons';

export function SearchBox({ label, value }: { label: string; value: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    // The search button of the header comes here with #search.
    const focus = () => { if (window.location.hash === '#search') input.current?.focus(); };
    focus();
    window.addEventListener('hashchange', focus);
    return () => { window.removeEventListener('hashchange', focus); clearTimeout(timer.current); };
  }, []);
  const search = (text: string) => {
    clearTimeout(timer.current);
    const query = new URLSearchParams(params);
    if (text.trim()) query.set('q', text.trim()); else query.delete('q');
    router.replace(`/products?${query}`, { scroll: false });
  };
  return (
    <form role="search" id="search" className="flex h-16 items-center gap-3.5 rounded-full bg-panel px-[26px] focus-within:outline-2 focus-within:outline-ink"
      onSubmit={(e) => { e.preventDefault(); search(input.current?.value ?? ''); }}>
      <SearchIcon className="shrink-0" />
      <input ref={input} type="search" name="q" defaultValue={value} maxLength={100} aria-label={label} placeholder={label} autoComplete="off"
        onChange={(e) => { clearTimeout(timer.current); const text = e.target.value; timer.current = setTimeout(() => search(text), 400); }}
        className="h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-faint" />
    </form>
  );
}

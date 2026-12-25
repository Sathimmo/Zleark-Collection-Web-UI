'use client';
import { useRef } from 'react';
import { BarcodeIcon } from '@/components/icons';
import { useScanner } from '@/hooks/use-scanner';

type Props = { label: string; value: string; onChange: (v: string) => void; onEnter: (v: string) => void; status?: string };

export function ScanBar({ label, value, onChange, onEnter, status }: Props) {
  const input = useRef<HTMLInputElement>(null);
  useScanner(input, onEnter);
  return (
    <form role="search" className="flex h-15 items-center rounded-full bg-panel px-6 focus-within:outline-2 focus-within:outline-ink"
      onSubmit={(e) => { e.preventDefault(); if (value.trim()) onEnter(value.trim()); }}>
      <BarcodeIcon className="mr-4 shrink-0" />
      <input ref={input} type="text" aria-label={label} placeholder={label} value={value} onChange={(e) => onChange(e.target.value)}
        autoComplete="off" spellCheck={false} maxLength={100} enterKeyHint="search" className="h-full min-w-0 flex-1 bg-transparent outline-none" />
      {status && <p className="ml-3 flex shrink-0 items-center gap-2 text-sm text-good"><span aria-hidden className="size-2 rounded-full bg-good" />{status}</p>}
    </form>
  );
}

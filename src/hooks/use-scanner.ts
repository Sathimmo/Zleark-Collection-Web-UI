'use client';
import { useEffect, useRef, type RefObject } from 'react';

const FAST = 40; // milliseconds between two keys of a scanner; nobody types that fast

/**
 * A scanner types like a keyboard and ends with Enter. Keys pressed outside a text box go to the scan box. A scan that
 * lands in another text box, such as a discount or a count, is taken out of it and given to {@code onScan}.
 */
export function useScanner(input: RefObject<HTMLInputElement | null>, onScan: (code: string) => void) {
  const latest = useRef(onScan);
  useEffect(() => { latest.current = onScan; });
  useEffect(() => {
    input.current?.focus({ preventScroll: true });
    let burst = '', last = 0, before = '';
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.key === 'Shift') return;
      const box = (e.target as HTMLElement).closest?.('input, textarea, select, [contenteditable]');
      if (!box) {
        if (e.key.length === 1 && e.key !== ' ') input.current?.focus({ preventScroll: true });
        return;
      }
      if (box === input.current || !(box instanceof HTMLInputElement)) return;
      const fast = e.timeStamp - last <= FAST;
      last = e.timeStamp;
      if (e.key === 'Enter' && fast && burst.length >= 4) {
        e.preventDefault();
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(box, before);
        box.dispatchEvent(new Event('input', { bubbles: true }));
        latest.current(burst);
        burst = '';
      } else if (e.key.length === 1) {
        if (!fast) { burst = ''; before = box.value; }
        burst += e.key;
      } else burst = '';
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [input]);
}

'use client';
import { useCallback, useMemo, useSyncExternalStore } from 'react';

const listeners = new Set<() => void>();
const subscribe = (run: () => void) => { listeners.add(run); return () => { listeners.delete(run); }; };

/** State that stays in this browser tab after a reload, so half-done work is not lost. Never put a login or a customer in it. */
export function useSaved<T>(key: string, initial: T): [T, (next: (now: T) => T) => void] {
  const raw = useSyncExternalStore(subscribe, () => sessionStorage.getItem(key), () => null);
  const read = useCallback((text: string | null): T => {
    try { return text ? (JSON.parse(text) as T) : initial; } catch { return initial; }
  }, [initial]);
  const value = useMemo(() => read(raw), [raw, read]);
  const set = useCallback((next: (now: T) => T) => {
    sessionStorage.setItem(key, JSON.stringify(next(read(sessionStorage.getItem(key)))));
    listeners.forEach((run) => run());
  }, [key, read]);
  return [value, set];
}

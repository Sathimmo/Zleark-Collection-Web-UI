'use client';
import { useEffect, useState } from 'react';

/** Whole seconds until a moment; null when there is none. */
export function useCountdown(until: string | null): number | null {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    if (!until) return;
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, 500);
    return () => { clearTimeout(first); clearInterval(timer); };
  }, [until]);
  return until && now !== null ? Math.max(0, Math.ceil((new Date(until).getTime() - now) / 1000)) : null;
}

'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

/** Loads the page again every 2 seconds until the server stops showing this. */
export function Refresh() {
  const router = useRouter();
  useEffect(() => { const timer = setInterval(() => router.refresh(), 2_000); return () => clearInterval(timer); }, [router]);
  return null;
}

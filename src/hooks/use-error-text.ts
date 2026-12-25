'use client';
import { useTranslations } from 'next-intl';
import { ResultError } from '@/lib/result';

/** The message for a backend errorCode, in simple words. */
export function useErrorText() {
  const t = useTranslations('errors');
  return (error: unknown): string => {
    const code = typeof error === 'string' ? error : error instanceof ResultError ? error.code : 'INTERNAL_ERROR';
    // The backend can send a code that has no text yet.
    const key = code as 'INTERNAL_ERROR';
    return t.has(key) ? t(key) : t('INTERNAL_ERROR');
  };
}

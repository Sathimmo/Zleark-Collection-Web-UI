import { unstable_rethrow } from 'next/navigation';
import { ZodError } from 'zod';

export type Result<T> = { ok: true; data: T } | { ok: false; code: string };

/** Runs a server action. The browser only gets an error code, never a stack or a backend message. */
export async function result<T>(run: () => Promise<T>): Promise<Result<T>> {
  try {
    return { ok: true, data: await run() };
  } catch (e) {
    unstable_rethrow(e);
    if (e instanceof ZodError) return { ok: false, code: 'VALIDATION_FAILED' };
    const code = (e as { code?: unknown }).code;
    if (typeof code === 'string') return { ok: false, code };
    console.error('Action failed:', e instanceof Error ? e.message : 'unknown error');
    return { ok: false, code: 'INTERNAL_ERROR' };
  }
}

export class ResultError extends Error {
  constructor(readonly code: string) { super(code); }
}

/** For TanStack Query, which wants errors to be thrown. */
export function unwrap<T>(r: Result<T>): T {
  if (r.ok) return r.data;
  throw new ResultError(r.code);
}

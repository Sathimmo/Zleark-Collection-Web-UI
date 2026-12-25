import 'server-only';
import { api } from '@/lib/api';

export type Page<T> = { content: T[]; page: number; size: number; totalElements: number; totalPages: number };

/** All pages of a list, at most 20 x 100 rows. */
export async function listAll<T>(path: string, query: Record<string, string | number | boolean | undefined> = {}, auth = true): Promise<T[]> {
  const first = await api<Page<T>>(path, { auth, query: { ...query, page: 0, size: 100 } });
  const rest = await Promise.all(Array.from({ length: Math.min(first.totalPages, 20) - 1 > 0 ? Math.min(first.totalPages, 20) - 1 : 0 },
    (_, i) => api<Page<T>>(path, { auth, query: { ...query, page: i + 1, size: 100 } })));
  return [first, ...rest].flatMap((p) => p.content);
}

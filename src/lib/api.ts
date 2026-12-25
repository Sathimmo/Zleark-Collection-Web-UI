import 'server-only';
import { accessToken } from './tokens';

/** An error answer of the backend (ProblemDetail). {@code code} is its errorCode. */
export class ApiError extends Error {
  constructor(readonly status: number, readonly code: string, readonly detail?: string, readonly body?: Record<string, unknown>) {
    super(`${status} ${code}`);
  }
}

type Options = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined | string[]>;
  idempotencyKey?: string;
  /** false: do not send the login, for public endpoints. */
  auth?: boolean;
};

const gateway = () => process.env.API_GATEWAY_URL ?? 'http://localhost:8080';

export async function apiResponse(path: string, { method = 'GET', body, query, idempotencyKey, auth = true }: Options = {}): Promise<Response> {
  const url = new URL(`/api/v1${path}`, gateway());
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value === undefined) continue;
    url.searchParams.set(key, Array.isArray(value) ? value.join(',') : String(value));
  }
  const headers = new Headers();
  const token = auth ? await accessToken() : null;
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (idempotencyKey) headers.set('Idempotency-Key', idempotencyKey);
  const isForm = body instanceof FormData;
  if (body !== undefined && !isForm) headers.set('Content-Type', 'application/json');

  let res: Response;
  try {
    res = await fetch(url, {
      method, headers, cache: 'no-store', signal: AbortSignal.timeout(20_000),
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(503, 'DOWNSTREAM_UNAVAILABLE');
  }
  if (res.ok) return res;
  const problem = (await res.json().catch(() => null)) as { errorCode?: string; detail?: string } | null;
  const fallback = res.status === 401 ? 'UNAUTHORIZED' : res.status === 403 ? 'ACCESS_DENIED' : res.status === 429 ? 'TOO_MANY_REQUESTS' : 'INTERNAL_ERROR';
  throw new ApiError(res.status, problem?.errorCode ?? fallback, problem?.detail, problem ?? undefined);
}

export async function api<T>(path: string, options?: Options): Promise<T> {
  const res = await apiResponse(path, options);
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

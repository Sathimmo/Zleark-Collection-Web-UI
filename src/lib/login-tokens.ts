// Talks to /auth of the gateway. No Next.js imports, so auth.ts and proxy.ts can use it too.
export type Tokens = { accessToken: string; refreshToken: string; expiresAt: number };
type LoginResponse = { accessToken: string; refreshToken: string; expiresIn: number };

const url = (path: string) => `${process.env.API_GATEWAY_URL ?? 'http://localhost:8080'}/api/v1/auth/${path}`;

export async function postAuth(path: 'login' | 'refresh' | 'logout', body: unknown): Promise<Response> {
  return fetch(url(path), {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), cache: 'no-store',
    signal: AbortSignal.timeout(15_000),
  });
}

export async function toTokens(res: Response): Promise<Tokens> {
  const data = (await res.json()) as LoginResponse;
  return { accessToken: data.accessToken, refreshToken: data.refreshToken, expiresAt: Date.now() + data.expiresIn * 1000 };
}

export const isFresh = (tokens: Tokens) => tokens.expiresAt - Date.now() > 20_000;

// Several parts of one page can find the same old token at once: they share one refresh.
const running = new Map<string, Promise<Tokens | null>>();

/** New tokens, or null when the session is over. Throws when the backend does not answer. */
export function refreshTokens(refreshToken: string): Promise<Tokens | null> {
  const existing = running.get(refreshToken);
  if (existing) return existing;
  const job = (async () => {
    const res = await postAuth('refresh', { refreshToken });
    if (res.ok) return toTokens(res);
    if (res.status === 401 || res.status === 400) return null;
    throw new Error(`refresh failed: ${res.status}`);
  })();
  running.set(refreshToken, job);
  const forget = () => running.delete(refreshToken);
  job.then(() => setTimeout(forget, 30_000).unref?.(), forget);
  return job;
}

/** The claims of a token that came straight from the gateway. Only for showing the right pages; the backend checks the token. */
export function claimsOf(accessToken: string): { sub: string; name: string; roles: string[] } {
  const payload = JSON.parse(Buffer.from(accessToken.split('.')[1] ?? '', 'base64url').toString('utf8'));
  return { sub: payload.sub, name: payload.name ?? payload.preferred_username ?? '', roles: payload.realm_access?.roles ?? [] };
}

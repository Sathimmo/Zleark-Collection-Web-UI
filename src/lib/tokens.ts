import 'server-only';
import { cookies } from 'next/headers';
import { getToken } from 'next-auth/jwt';
import { cache } from 'react';
import { isLoggedOut, LOGGED_OUT_COOKIE } from './logged-out';
import { isFresh, refreshTokens, type Tokens } from './login-tokens';

type StoredLogin = { tokens: Tokens; sid: string | null; secure: boolean };

/** The login in the encrypted, httpOnly cookie, or null when it was logged out. It never leaves the server. */
export const storedLogin = cache(async (): Promise<StoredLogin | null> => {
  // The cookie store and not the headers: right after a login only the store has the new cookie.
  const jar = await cookies();
  const secure = jar.getAll().some((c) => c.name.startsWith('__Secure-authjs.session-token'));
  const token = await getToken({ req: { headers: new Headers({ cookie: jar.toString() }) }, secret: process.env.AUTH_SECRET, secureCookie: secure });
  const tokens = token?.tokens as Tokens | undefined;
  if (!tokens || isLoggedOut(token?.sid, jar.get(LOGGED_OUT_COOKIE)?.value)) return null;
  return { tokens, sid: typeof token?.sid === 'string' ? token.sid : null, secure };
});

export const accessToken = cache(async (): Promise<string | null> => {
  const tokens = (await storedLogin())?.tokens;
  if (!tokens) return null;
  if (isFresh(tokens)) return tokens.accessToken;
  // proxy.ts saves new tokens in the cookie; this is for the request that is running now.
  return (await refreshTokens(tokens.refreshToken).catch(() => null))?.accessToken ?? null;
});

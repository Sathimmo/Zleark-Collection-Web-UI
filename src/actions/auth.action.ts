'use server';
import { AuthError } from 'next-auth';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { signIn, signOut } from '@/auth';
import { claimsOf, postAuth } from '@/lib/login-tokens';
import { LOGGED_OUT_COOKIE, LOGIN_MAX_AGE } from '@/lib/logged-out';
import { homeOf, mainRole, mayOpen } from '@/lib/roles';
import { storedLogin } from '@/lib/tokens';

const Login = z.object({ username: z.string().trim().min(1).max(255), password: z.string().min(1).max(128), next: z.string().max(500).optional() });

/** Returns where to go, or the error code. */
export async function loginAction(input: z.input<typeof Login>): Promise<{ ok: true; to: string } | { ok: false; code: string }> {
  const parsed = Login.safeParse(input);
  if (!parsed.success) return { ok: false, code: 'VALIDATION_FAILED' };
  const { username, password, next } = parsed.data;
  try {
    await signIn('credentials', { username, password, redirect: false });
  } catch (e) {
    if (e instanceof AuthError) return { ok: false, code: (e as { code?: string }).code ?? 'INVALID_CREDENTIALS' };
    throw e;
  }
  // auth() still sees the request from before the login, so the role comes from the new cookie.
  const tokens = (await storedLogin())?.tokens;
  const role = tokens ? mainRole(claimsOf(tokens.accessToken).roles) : 'CUSTOMER';
  // Only a path on this site, and only one this role may open.
  const wanted = next && /^\/(?![/\\])/.test(next) ? next : null;
  return { ok: true, to: wanted && mayOpen(wanted.split('?')[0]!, role) ? wanted : homeOf(role) };
}

export async function logoutAction() {
  const login = await storedLogin();
  if (login?.sid) {
    (await cookies()).set(LOGGED_OUT_COOKIE, login.sid, { httpOnly: true, sameSite: 'lax', secure: login.secure, path: '/', maxAge: LOGIN_MAX_AGE });
  }
  // The cookie goes away even when the backend does not answer.
  if (login) await postAuth('logout', { refreshToken: login.tokens.refreshToken }).catch(() => null);
  await signOut({ redirectTo: '/login' });
}

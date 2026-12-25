import NextAuth, { CredentialsSignin, type DefaultSession } from 'next-auth';
import { cookies } from 'next/headers';
import Credentials from 'next-auth/providers/credentials';
import { claimsOf, isFresh, postAuth, refreshTokens, toTokens, type Tokens } from '@/lib/login-tokens';
import { isLoggedOut, LOGGED_OUT_COOKIE, LOGIN_MAX_AGE } from '@/lib/logged-out';
import { mainRole, type Role } from '@/lib/roles';

declare module 'next-auth' {
  interface Session { user: { id: string; name: string; role: Role } & DefaultSession['user'] }
  interface User { role?: Role; tokens?: Tokens }
}

/** {@code code} is the backend's errorCode. */
export class LoginFailed extends CredentialsSignin {
  constructor(code: string) { super(); this.code = code; }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  pages: { signIn: '/login' },
  session: { strategy: 'jwt', maxAge: LOGIN_MAX_AGE },
  providers: [
    Credentials({
      credentials: { username: {}, password: {} },
      async authorize({ username, password }) {
        const res = await postAuth('login', { username, password }).catch(() => null);
        if (!res) throw new LoginFailed('DOWNSTREAM_UNAVAILABLE');
        if (!res.ok) {
          const problem = await res.json().catch(() => null);
          throw new LoginFailed(problem?.errorCode ?? (res.status === 429 ? 'TOO_MANY_REQUESTS' : 'DOWNSTREAM_UNAVAILABLE'));
        }
        const tokens = await toTokens(res);
        const claims = claimsOf(tokens.accessToken);
        return { id: claims.sub, name: claims.name, role: mainRole(claims.roles), tokens };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) return { sid: crypto.randomUUID(), sub: user.id, name: user.name, role: user.role, tokens: user.tokens };
      const tokens = token.tokens as Tokens | undefined;
      if (!tokens || isLoggedOut(token.sid, (await cookies()).get(LOGGED_OUT_COOKIE)?.value)) return null;
      if (isFresh(tokens)) return token;
      try {
        const fresh = await refreshTokens(tokens.refreshToken);
        if (!fresh) return null; // logged out, or the account was turned off
        return { ...token, role: mainRole(claimsOf(fresh.accessToken).roles), tokens: fresh };
      } catch {
        return token; // the backend is away for a moment: keep the login
      }
    },
    // Only what pages may show. No tokens: the browser can read the session.
    session({ session, token }) {
      session.user = { ...session.user, id: token.sub ?? '', name: token.name ?? '', role: (token.role as Role) ?? 'CUSTOMER' };
      return session;
    },
  },
});

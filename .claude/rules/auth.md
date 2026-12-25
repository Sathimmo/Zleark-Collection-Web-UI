# Login and roles

- Tokens stay in the encrypted httpOnly cookie of Auth.js. `accessToken()` in `src/lib/tokens.ts` runs only on the server.
  Never return a token from a server action, put it in the session, a log, a URL or localStorage.
- `src/proxy.ts` sends people away from pages they may not open. That is not enough: every page calls
  `requireUser(permission)` and every server action calls `checkUser(permission)`.
- Permissions live only in `src/lib/roles.ts` and copy the `@PreAuthorize` rules of the backend. Hide what a role cannot use.
- Tests use the dev users of `infra/keycloak/realm-export.json`. Never write a password in a file or an answer.

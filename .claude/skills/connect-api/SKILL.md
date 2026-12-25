---
name: connect-api
description: Connect a Z'Leerk page to the real backend through the gateway.
argument-hint: <page or endpoint>
---

1. Find the endpoint in `services/*/src/main/java/**/controller/` and read its request, response and `@PreAuthorize`.
   Do not invent endpoints. Do not change the backend without a yes.
2. Types: `pnpm api:types` (backend must run) writes `src/types/api/`. If two classes have the same name inside, the
   generated type can be wrong: compare with the Java record.
3. Add the call to `src/services/<name>.service.ts` with `api()` or `listAll()`. The browser never calls the gateway.
4. Add a server action with a Zod check, `checkUser(permission)` and `result()` when the browser needs it.
5. A POST that creates something sends an `Idempotency-Key` (`.claude/rules/money.md`).
6. Add each new `errorCode` to `errors` in `src/messages/en.json`, in simple words that say what to do.
7. Endpoint does not exist: write it in `docs/backend-requests.md` and add a typed mock that only works with
   `NEXT_PUBLIC_USE_MOCKS=true` and never in production.
8. Try it with the real backend and update `docs/frontend-api-guide.md`.

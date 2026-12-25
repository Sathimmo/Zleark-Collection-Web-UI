---
name: add-tests
description: Add Vitest or Playwright tests to the Z'Leerk web app.
argument-hint: <file or page>
---

- Pure logic (roles, money format, ticket, tables): Vitest in `tests/unit/<name>.test.ts`, run `pnpm test`.
- What a person does: Playwright in `tests/e2e/<page>.spec.ts`, run `pnpm test:e2e`. It needs the real backend, mocks off:
  see "Start the local backend" in `docs/web-work-plan.md`.

1. Take the expected result from the rule or the Java code, not from what the page shows now.
2. Use `login()` from `tests/e2e/users.ts` and find things by role and label, never by CSS class.
3. Tests run at the same time and share the data: do not count on an exact stock number that another test changes.
4. Test the wrong way too: wrong input, wrong role, backend error.
5. If a test finds a bug, fix the code, not the test.

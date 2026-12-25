---
name: new-feature
description: Add a new feature or page to the Z'Leerk web app in the right folders.
argument-hint: <feature or page>
---

1. Read `.claude/rules/features.md` and look at `src/features/pos/` as the example.
2. Find the page in Figma with the `figma-screen` skill. Not in Figma: ask first.
3. Find the endpoints with the `connect-api` skill, before writing the screen.
4. Write in this order: types, service, action, screen, route. Reuse `src/components/`.
5. Put the words in `src/messages/en.json`. Add loading, empty and error states.
6. New path for one role only: add it to `mayOpen` in `src/lib/roles.ts` with a test.
7. Add tests with the `add-tests` skill, then run `pnpm typecheck`, `pnpm lint`, `pnpm test`.

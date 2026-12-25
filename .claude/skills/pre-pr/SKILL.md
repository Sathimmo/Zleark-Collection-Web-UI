---
name: pre-pr
description: Last check before the user pushes or opens a pull request for the Z'Leerk web app.
disable-model-invocation: true
---

1. `git status` and `git diff main...HEAD -- web/`. No `.env.local`, token, password, picture of real people or test output.
2. Run at the same time: `pnpm typecheck`, `pnpm lint`, `pnpm test`. Then `pnpm build`, then `pnpm test:e2e`.
3. Changed pages: compare with Figma once more (`figma-screen`) and run `accessibility-check`.
4. Mocks are off, and nothing in `docs/backend-requests.md` is needed for the change to work.
5. The table in `docs/web-work-plan.md` agrees with the code.
6. Tell the user what passed, what failed and what was not checked. Do not push, merge or deploy without a yes.

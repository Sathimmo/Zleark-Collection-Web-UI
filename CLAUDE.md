# Z'Leerk web

The shop, the staff pages and the admin pages of Z'Leerk in one Next.js app. Figma is the source for how it looks,
the backend next to this folder (`../Zleark-Collection-API`, its `docs/ARCHITECTURE.md`) for what it does.

@AGENTS.md

Read `docs/web-work-plan.md` first: what is done, what is next, how to start the backend. To go on with the work, use the
`continue-work` skill of the repo.

## Commands

```bash
pnpm dev          # http://localhost:3000, needs .env.local (see .env.example)
pnpm typecheck && pnpm lint && pnpm test
pnpm test:e2e     # needs the app and the real backend
pnpm build
```

## How a click reaches the backend

Browser → server action (`src/actions/`) → service (`src/services/`) → `src/lib/api.ts` → gateway `:8080`.
The browser never calls the gateway and never sees a token.

## Rules

- `.claude/rules/`: `auth.md`, `features.md`, `shadcn-components.md`, `money.md`. Read the one that fits before you start.
- Nothing on a page that is not in Figma. Words are in `src/messages/en.json`.
- One shop: no store, branch or location choice, no opening or closing of a shift.
- "Can sell" is the shop stock minus what is held for orders, as the backend says. Times are Phnom Penh time.
- Every page has loading, empty and error states, works with the keyboard and shows the focus.
- Shop pages work from 375px, staff and admin pages from tablet size (768px).
- Do not change the backend, push, merge or deploy without a yes from the user.

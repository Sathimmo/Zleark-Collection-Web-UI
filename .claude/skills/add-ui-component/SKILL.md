---
name: add-ui-component
description: Add a shared UI component, from shadcn/ui or by hand, in the Z'Leerk style.
argument-hint: <component>
---

1. Look in `src/components/ui/` and `src/components/`. If something close exists, extend it.
2. Needs keyboard or focus logic (dialog, menu, select): `pnpm dlx shadcn@latest add <name>`, or use `radix-ui`, which is installed.
   Keep only the new file; undo changes to `globals.css` and other components.
3. Restyle with `.claude/rules/shadcn-components.md`. Compare with Figma, not with the shadcn look.
4. Keep it general: no API call and no words inside; words come in as props or from `common` in `en.json`.
5. Check it with the keyboard only, then run `pnpm typecheck` and `pnpm lint`.

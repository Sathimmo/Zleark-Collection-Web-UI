# Where code goes

- `src/app/`: routes only. A page checks the user, loads data and gives it to a feature.
- `src/features/<name>/`: the screens of one feature, with their types and hooks. Staff and admin use the same feature.
- `src/components/`: shared by two features or more. `src/components/ui/` knows nothing about shoes, sales or stock.
- `src/services/*.service.ts`: the only place that calls the gateway, always through `src/lib/api.ts`, `server-only`.
- `src/actions/*.action.ts`: what the browser may call. Zod check, role check, then a service. Returns `Result<T>`.
- Server components load the first data. TanStack Query is for data that changes while the page is open.
- All words are in `src/messages/en.json`. One shop: no store, branch or shift choice anywhere.

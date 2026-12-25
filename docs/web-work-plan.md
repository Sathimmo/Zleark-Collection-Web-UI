# Web work plan (progress file)

- **Last updated:** 2026-12-25
- **Folder:** `Zleark-Collection-Web-UI` (not in git yet). The backend is next to it in `Zleark-Collection-API`; steps 1 and 2 below run there.
  Older work is on branch `web` of that repo
- **Doing now:** nothing. The second look at all 27 pages is done
- **Next step:** the answers to the questions below, then the merge of `web` (only after a yes)
- **Waiting for my answer:**
  1. "Finish sale" and "Check payment" lead nowhere in Figma. Now the page shows "Payment received", "New sale" and "Print receipt". OK?
  3. "Low" on the stock page needs a warning level per product. The backend starts it at 0 and no Figma page sets it, so new
     products are never "Low". Use a fixed level, for example 5, when it is 0?
  4. What are the addresses of Telegram, Instagram and Facebook (`src/constants/shop.ts`), and what should "Size guide" open? Both show without a link now.
  5. Checkout shows Card and Cash like Figma, but the backend refuses cash online and cards need Stripe.js. Now a message says "not ready online yet". Keep, or hide them?
  6. "Forgot password?" has no page in Figma. Now it sends the email to the address typed on the log in page. OK?
  7. Which of the open requests in `backend-requests.md` may be built?
  8. A price saved by hand is locked, so the backend makes no new price ideas for it. Products from "Add product" are locked too. OK?
  9. After a KHQR refund is approved, the money is sent by hand from the bank app. No page in Figma records that. Add one?
- **Known problems:**
  - The app needs backend commit 6a138d4 (log out, cash change). It is on branch `web`, not on `main`. A backend built from `main` breaks
    the log out and the cash payment.
  - "Add product" books the first pieces as a delivery from "Starting stock", because only a delivery keeps the cost.
  - A store manager does not see "Lowest allowed": the backend does not let managers read price rules.
  - The gateway stops waiting after 3 s. The first "Add product" after a restart is slower; the page asks once more by itself with the same key.
  - ABA PayWay is only tested up to the "not set up" message: it needs merchant values in the backend.
  - Real KHQR needs `BAKONG_ACCOUNT_ID` and `BAKONG_TOKEN` in the backend. Local tests use a stand-in (`scripts/fake-bakong.mjs`).
  - After a restart of one service, wait about 30 s: the others do not find it before that.

## Start the local backend

1. `docker compose -p zleark-web -f infra/docker-compose.yml start` (a separate test set; the old `zleark-*` containers were made
   before the newest backend code, so they stay stopped and their data is not touched). First time: `up -d` in place of `start`.
2. `./mvnw -q -T 3 -DskipTests package` with Java 25, when the backend code changed.
3. `scripts/backend.sh start`, about 1 minute for all services. `stop` stops only what the script started.
4. `node scripts/seed.mjs` for the Figma products, prices and stock. `pnpm api:types` makes the API types again.

5. The app: `pnpm dev` with a `.env.local` made from `.env.example`. Tests: `pnpm test:e2e`.

## Order of work

1. Two small backend changes. 2. App setup, docs, rules, skills. 3. Shared components, layouts, login, roles, API types.
4. Staff pages 12-18. 5. Shop pages 01-11. 6. Admin pages 19-27. 7. Full test with the real backend, mocks off.

## Decisions by the user

- 2026-12-25: `web/` lives in the backend repo, on branch `web`, in its own worktree.
- 2026-12-25: yes to a log out endpoint and to an endpoint that calculates cash change without saving.
- 2026-12-25: the container `spring_backend` (another project, port 8080) may be stopped.
- 2026-12-25: Sell cards (top right) and the ticket lines on Sell, Cash and KHQR show the size, which is not in Figma. Question 2 is answered.
- 2026-12-25: work goes on only in `Zleark-Collection-Web-UI`. `Zleark-Collection-API` is only read, never changed.
- 2026-12-25: the whole backend API is written down in `docs/api/`.
- Backend log out and cash change preview: done, tested, commit 6a138d4.

## Second look (2026-12-25)

- Log out: an answer that was still on its way could bring the old login back. Fixed with a log out mark (`src/lib/logged-out.ts`).
- Browser tests: right after a backend start the first ones fail; wait 30 s. More than 10 logins at once meet the login limit.
- All 27 pages compared again side by side at 1440px. Fixed: font of the titles (Bricolage Grotesque needs its `opsz` axis), letter
  spacing, the landing pictures, the Sell icon, the 1px line of outlined buttons, spacing on 03, 07, 08, 15, 19 and 23.
  The text positions measured on 03, 07, 08, 15, 19 and 23 are within about 1.5px of Figma.
- What still differs is data: order numbers, names, amounts, test products, and rows an admin may not edit (backend rule).
- All 27 page types fit without sideways scrolling: shop at 375px, staff and admin at 768px.
- Browser tests sell real test stock. When the Leather Biker Jacket is sold out "buy with KHQR" fails: run `node scripts/seed.mjs stock`.
- Tests against another port: `E2E_URL=http://localhost:3001 pnpm test:e2e`.

## Pages

| Page | Figma node | Looks like Figma | Connected to API | Tested | Commit |
| --- | --- | --- | --- | --- | --- |
| 01 Log in | 18-861 | yes | yes | yes | "Add login and selling pages" |
| 02 Sign up | 18-894 | yes | yes | yes | "Add shop pages" |
| 03 Landing | 9-146 | yes | yes | yes | "Add shop pages" |
| 04 All products | 15-469 | yes | yes | yes | "Add shop pages" |
| 05 Product page | 12-284 | yes | yes | yes | "Add shop pages" |
| 06 Cart | 14-388 | yes | yes | yes | "Add shop pages" |
| 07 Checkout | 13-379 | yes | yes | yes | "Add shop pages" |
| 08 KHQR payment (shop) | 17-852 | yes | yes | yes | "Add shop pages" |
| 09 Payment received | 17-915 | yes | yes | yes | "Add shop pages" |
| 10 Receipt | 18-938 | yes | yes | yes | "Add shop pages" |
| 11 My account | 18-985 | yes | yes | yes | "Add shop pages" |
| 12 Staff: Sell | 18-2700 | yes | yes | yes | "Add login and selling pages" |
| 13 Staff: KHQR payment | 18-2571 | yes | yes | yes | "Add login and selling pages" |
| 14 Staff: Cash payment | 18-2623 | yes | yes | yes | "Add login and selling pages" |
| 15 Staff: Stock | 18-1186 | yes | yes | yes | "Add stock pages" |
| 16 Staff: Receive goods | 18-2111 | yes | yes | yes | "Add stock pages" |
| 17 Staff: Move stock | 18-2178 | yes | yes | yes | "Add stock pages" |
| 18 Staff: Count stock | 18-2248 | yes | yes | yes | "Add stock pages" |
| 19 Admin: Today | 18-2879 | yes | yes | yes | "Add admin pages" |
| 20 Admin: Orders | 18-3036 | yes | yes | yes | "Add admin pages" |
| 21 Admin: Sell | 18-3172 | yes | yes | yes | "Add admin pages" |
| 22 Admin: Stock | 18-3363 | yes | yes | yes | "Add admin pages" |
| 23 Admin: Products and prices | 18-3529 | yes | yes | yes | "Add admin pages" |
| 24 Admin: Add product | 18-3669 | yes | yes | yes | "Add admin pages" |
| 25 Admin: Staff | 18-3776 | yes | yes | yes | "Add admin pages" |
| 26 Admin: Add staff | 18-4199 | yes | yes | yes | "Add admin pages" |
| 27 Admin: Edit staff | 18-4257 | yes | yes | yes | "Add admin pages" |

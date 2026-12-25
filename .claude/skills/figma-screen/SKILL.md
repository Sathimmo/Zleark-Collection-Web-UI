---
name: figma-screen
description: Build or check one Z'Leerk page against Figma in Chrome. Use for any page of the 27-page table.
argument-hint: <page number>
---

Figma is the source. Look at it only in Chrome, in a new tab. No files, no Figma MCP tools, no asking the user for pictures.
Never edit, move or delete anything there. If something changed by mistake, undo it at once and tell the user.
If Chrome or Figma does not open, stop and tell the user. Never guess the design.

- Design: `https://www.figma.com/design/JAaHErwXHs1X0q3lHdVLZt/Zleark-Collection---UI-design?node-id=NODE`
- Clean view: `https://www.figma.com/proto/JAaHErwXHs1X0q3lHdVLZt/Zleark?node-id=NODE&starting-point-node-id=NODE&scaling=scale-down`

| Shop | | Staff | | Admin | |
| --- | --- | --- | --- | --- | --- |
| 01 Log in | 18-861 | 12 Sell | 18-2700 | 19 Today | 18-2879 |
| 02 Sign up | 18-894 | 13 KHQR payment | 18-2571 | 20 Orders | 18-3036 |
| 03 Landing | 9-146 | 14 Cash payment | 18-2623 | 21 Sell | 18-3172 |
| 04 All products | 15-469 | 15 Stock | 18-1186 | 22 Stock | 18-3363 |
| 05 Product page | 12-284 | 16 Receive goods | 18-2111 | 23 Products and prices | 18-3529 |
| 06 Cart | 14-388 | 17 Move stock | 18-2178 | 24 Add product | 18-3669 |
| 07 Checkout | 13-379 | 18 Count stock | 18-2248 | 25 Staff | 18-3776 |
| 08 KHQR payment | 17-852 | | | 26 Add staff | 18-4199 |
| 09 Payment received | 17-915 | | | 27 Edit staff | 18-4257 |
| 10 Receipt | 18-938 | | | | |
| 11 My account | 18-985 | | | | |

## Steps, one page at a time

1. Open the clean view, look at the whole page, then zoom into every part.
2. Measure. The page is 1440px wide: real size = size on the screen / (width of the page on the screen / 1440).
   Click a part in the design view only when size, color or font is not clear.
3. Click the buttons in the clean view to see where they go. "Link to ..." boxes are not part of the page.
4. Build it: same words, order, spacing and sizes. No page, button or field that is not in Figma.
5. Take a picture of the local page at 1440px, list the differences with Figma, fix, and compare again until none are left.
6. Shop pages: also check 375px. Staff and admin pages: also 768px.
7. Check loading, empty and error states. Update `docs/web-work-plan.md` and commit.

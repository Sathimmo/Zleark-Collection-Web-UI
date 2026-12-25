---
name: accessibility-check
description: Check Z'Leerk pages for labels, keyboard use, focus, contrast and messages for screen readers.
argument-hint: <file or page, default is the changed files>
---

1. Labels: every text box has a label, every icon button an `aria-label`, every picture a useful `alt` or `alt=""`.
2. Real elements: `<button>` does something, `<Link>` goes somewhere, tables are `<table>` with `<th>`.
3. Keyboard: go through the page with Tab, Enter, Space and Esc only. No trap, right order, focus always visible,
   focus goes into a dialog and back.
4. Changes without a new page (total, change, paid, error) use `aria-live`, `role="status"` or `role="alert"`.
5. Color is never the only sign. Contrast is at least 4.5:1 for normal text; work it out from `globals.css`.
6. Text at 200% zoom and at 375px (shop) or 768px (staff, admin) does not overlap.

Report `file:line`, who has the problem, and a fix. Say what was not checked.

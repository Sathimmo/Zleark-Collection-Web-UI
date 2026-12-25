# Money

- Prices, discounts, totals, riel amounts and change come from the backend. The browser shows them, it never adds, multiplies or converts them.
- Format with `src/lib/money.ts`: USD with 2 decimals only when needed, KHR without decimals.
- The browser may count pieces and notes. It sends the counts and shows the answer.
- Every order, sale, payment and stock change sends an `Idempotency-Key`. Make it once per attempt, keep it for a retry,
  and make a new one when the user changes what is sent.
- After a failed payment call, ask the backend for the state before offering to pay again.

# Backend requests

Endpoints a page needs and the backend does not have yet. Mocks for them work only with `NEXT_PUBLIC_USE_MOCKS=true`,
never in production. Nothing here is changed in the backend without a yes.

| Page | Needed | Why | State |
| --- | --- | --- | --- |
| all | `POST /auth/logout` | log out also at Keycloak | done, 6a138d4 |
| 14 | `POST /pos/sales/{id}/cash/quote` | change before the sale is finished | done, 6a138d4 |
| 05 | `GET /inventory/availability` without login | a guest cannot see which size is sold out | asked |
| 04 | size and colour filters, and a "most sold" sort in `/search/products` | now filtered on the Next.js server; "Most popular" uses the rating | asked |
| 03-11 | riel amounts in cart, quote and order | now the server shows dollars x rate, rounded to 100, only to read | asked |
| 08 | change the payment method of an unpaid order | now the order is cancelled and its products go back to the cart | asked |
| 07 | cash when picking up, for online orders | the backend refuses CASH for online orders | asked |
| 23 | cost, lowest allowed and suggested price per product, also for store managers | now read from deliveries, rules and suggestions one by one | asked |
| 23 | price ideas for locked prices | a price set by hand never gets a new idea | asked |
| 24 | a cost in `POST /admin/products/full` | now a second call books the pieces as a delivery with the cost | asked |

## Before production

- The gateway limits log in per address. Set `trustedProxies` for the Next.js server, or all customers share one limit.

## Small remarks

- OpenAPI of inventory-service: `CountStockRequest.Line` and `OpeningStockRequest.Line` have the same name, so the generated type of
  a count line says `quantity`, but the backend wants `counted`. A `@Schema(name = ...)` on both would fix it.

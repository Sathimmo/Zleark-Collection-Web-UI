# Backend API

Read from the code of `../Zleark-Collection-API` (branch `main`, 0b184be) and the types in `src/types/api/` on 2026-12-25.
Only the Next.js server calls this API, through [src/lib/api.ts](../../src/lib/api.ts). Which page calls what: [frontend-api-guide.md](../frontend-api-guide.md).
What is missing in the backend: [backend-requests.md](../backend-requests.md).

## Services

| File | What it does | Endpoints | Used by the app |
| --- | --- | --- | --- |
| [cart.md](cart.md) | Cart and saved pieces | 8 | 7 |
| [inventory.md](inventory.md) | Stock, moves and counts | 15 | 4 |
| [loyalty.md](loyalty.md) | Points | 9 | no |
| [media.md](media.md) | Pictures | 7 | 2 |
| [notification.md](notification.md) | Messages to customers | 11 | no |
| [order.md](order.md) | Checkout, orders, refund requests | 20 | 14 |
| [payment.md](payment.md) | Payments and refunds | 13 | 2 |
| [pos.md](pos.md) | Till: scan, sell, take payment | 21 | 11 |
| [pricing.md](pricing.md) | Prices, price rules, exchange rate | 19 | 7 |
| [product.md](product.md) | Products, sizes, categories, brands | 39 | 9 |
| [promotion.md](promotion.md) | Discounts and coupons | 10 | no |
| [report.md](report.md) | Today page and reports | 4 | 2 |
| [review.md](review.md) | Reviews | 9 | no |
| [search.md](search.md) | Product search | 2 | 1 |
| [shipping.md](shipping.md) | Delivery fee and parcels | 14 | 1 |
| [store.md](store.md) | Shop and warehouse data | 16 | no |
| [supplier.md](supplier.md) | Suppliers, orders to them, deliveries | 14 | 2 |
| [user.md](user.md) | Log in, account, staff | 21 | 10 |

Two of them, `POST /auth/logout` and `POST /pos/sales/{saleId}/cash/quote`, are only on backend branch `web` (commit 6a138d4), not on `main`.

## Address and login

- Everything goes to the gateway: `http://localhost:8080/api/v1/...` (`API_GATEWAY_URL`).
- Send `Authorization: Bearer <accessToken>`. `POST /auth/login` gives an access token (5 minutes) and a refresh token;
  `POST /auth/refresh` gives new ones. 401 `SESSION_ENDED` means: log in again.
- Who may call an endpoint: **no login** (anyone), **signed in** (any login, only the caller's own data), or the roles named there.
  Roles: `CUSTOMER`, `CASHIER`, `INVENTORY_CLERK`, `STORE_MANAGER`, `ADMIN`, `SUPER_ADMIN`. A service can still refuse more, for example another shop's data.

## Limits

- 50 calls a second for one user (100 at once); without a login the limit is for one address.
- `/auth/**`: 1 call a second for one address (10 at once). Too many calls give 429.
- The gateway stops waiting for a service after 3 seconds and answers 503.

## Lists

Query `page` (from 0), `size` (at most 100) and `sort` (`createdAt,desc`). The answer:
`{ content: [], page, size, totalElements, totalPages, first, last }`. `listAll()` in `src/services/page.ts` reads every page.

## Money, time and stock

- USD has 2 decimals. Riel amounts come from the backend, rounded to 100. The browser never calculates money.
- Times are UTC (`2026-12-25T07:00:00Z`); show them in Phnom Penh time.
- `canSell` = shop stock minus what is held for orders. Warehouse stock must first be moved to the shop.
- `storeId` may be left out: empty means the shop. The app never asks for a store.

## Idempotency-Key

Endpoints with this header do the work once for one key, so a repeat after a lost answer is safe. Use the same key for a retry and a new
key when the request changes; the same key with another request gives `IDEMPOTENCY_KEY_REUSED`.

## Errors

An error is a ProblemDetail. Use `errorCode`, never the text. `errors` is there only for `VALIDATION_FAILED`.

```json
{ "type": "https://zleark.com/problems/validation-failed", "title": "Validation failed", "status": 400, "detail": "One or more fields are invalid.",
  "errorCode": "VALIDATION_FAILED", "traceId": "...", "errors": [{ "field": "name", "message": "must not be blank" }] }
```

These codes can come from every service; the others are at the end of each file.

| Code | HTTP | Meaning |
| --- | --- | --- |
| `VALIDATION_FAILED` | 400 | Validation failed |
| `MALFORMED_REQUEST` | 400 | Malformed request |
| `UNAUTHORIZED` | 401 | Authentication required |
| `ACCESS_DENIED` | 403 | Access denied |
| `STORE_ACCESS_DENIED` | 403 | No access to this store |
| `RESOURCE_NOT_FOUND` | 404 | Resource not found |
| `CONFLICT` | 409 | Conflict |
| `CONCURRENT_MODIFICATION` | 409 | Resource was modified by someone else |
| `IDEMPOTENCY_KEY_REQUIRED` | 400 | Idempotency-Key header is required |
| `IDEMPOTENCY_KEY_REUSED` | 422 | Idempotency-Key was used with a different request |
| `BUSINESS_RULE_VIOLATION` | 422 | Business rule violated |
| `DOWNSTREAM_UNAVAILABLE` | 503 | A dependent service is unavailable |
| `INTERNAL_ERROR` | 500 | Internal error |

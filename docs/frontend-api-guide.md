# Which page calls what

All paths start with `/api/v1` on the gateway. The browser calls server actions; only `src/services/` calls these.
Every endpoint with its roles, body, answer and error codes: [api/README.md](api/README.md).

| Page | Endpoints | Service |
| --- | --- | --- |
| 01 Log in | `POST /auth/login`, `/auth/refresh`, `/auth/logout`, `/auth/forgot-password` | `lib/login-tokens.ts`, `actions/auth.action.ts`, `account.service.ts` |
| 02 Sign up | `POST /auth/register`, then the log in | `account.service.ts` |
| 03 Landing, 04 All products, 05 Product | `GET /products`, `/products/{slug}`, `/categories`, `/search/products`, `/prices/{variantId}`, `/prices/exchange-rate`, `/inventory/availability` | `shop.service.ts` |
| 06 Cart | `GET /cart`, `POST /cart/items`, `PUT` and `DELETE /cart/items/{variantId}`, `GET /wishlist`, `PUT` and `DELETE /wishlist/items/{variantId}` | `cart.service.ts` |
| 07 Checkout | `GET /users/me`, `/shipping/zones`, `POST /checkout/quote`, `POST /checkout` | `checkout.service.ts`, `account.service.ts` |
| 08 KHQR payment (shop) | `GET /orders/{orderId}`, `POST /payments/orders/{orderId}/initiate`, `/check`, `POST /orders/{orderId}/cancel` | `checkout.service.ts` |
| 09 Payment received, 10 Receipt | `GET /orders/{orderId}` | `checkout.service.ts` |
| 11 My account | `GET /orders`, `/wishlist`, `/users/me`, `PUT /users/me` | `checkout.service.ts`, `cart.service.ts`, `account.service.ts` |
| 12, 21 Sell | `GET /admin/inventory`, `/products`, `/categories`, `POST /products/variants/resolve`, `/prices/resolve`, `GET /pos/scan/{code}`, `/pos/products`, `POST /pos/quote`, `POST /pos/sales` | `pos.service.ts` |
| 13 KHQR payment | `GET /pos/sales/{id}`, `POST .../payment`, `/check-payment`, `PUT .../payment-method` | `pos.service.ts` |
| 14 Cash payment | `POST /pos/sales/{id}/cash/quote`, `/cash`, `GET .../receipt` | `pos.service.ts` |
| 15, 22 Stock | `GET /admin/inventory`, `POST /products/variants/resolve` | `stock.service.ts` |
| 16 Receive goods | `POST /admin/goods-receipts/direct`, `GET /products/scan/{code}`, `/products/variants/search` | `stock.service.ts` |
| 17 Move stock | `POST /admin/stock-transfers/move` | `stock.service.ts` |
| 18 Count stock | `POST /admin/inventory/counts` | `stock.service.ts` |
| 19 Today | `GET /admin/reports/today`, `/admin/reports/sales-summary/export`, `/admin/orders` | `report.service.ts`, `orders.service.ts` |
| 20 Orders | `GET /admin/orders/board`, `/admin/orders/{orderId}`, `POST /admin/orders/{orderId}/pack`, `/send`, `/deliver`, `GET /admin/refund-requests`, `POST .../approve`, `/refuse` | `orders.service.ts` |
| 23 Products and prices | `GET /admin/products`, `/admin/products/{productId}/variants`, `/admin/goods-receipts`, `/admin/prices/suggestions`, `/admin/prices/{variantId}`, `/admin/pricing-rules/{ruleId}`, `PUT /admin/prices/{variantId}` | `products.service.ts` |
| 24 Add product | `GET /categories`, `POST /media`, `/admin/products/full`, `/admin/goods-receipts/direct` | `products.service.ts` |
| 25 Staff, 26 Add staff, 27 Edit staff | `GET` and `POST /admin/staff`, `PUT /admin/staff/{staffId}` | `staff.service.ts` |
| Pictures | `GET /media/files/{id}` through `/api/media/[id]` | `app/api/media/[id]/route.ts` |

## Rules

- Errors are ProblemDetail with an `errorCode`. `lib/api.ts` throws `ApiError`, `lib/result.ts` gives the browser only the code,
  `use-error-text.ts` turns it into words from `errors` in `en.json`.
- Lists have pages of at most 100 rows; `listAll()` reads them all.
- Access tokens live 5 minutes; the login cookie gets a new one by itself.

# Till: scan, sell, take payment (pos-service)

All paths start with `/api/v1`. General rules: [README.md](README.md).

## Admin POS

### POST /admin/pos/registers

Add a register.

- Who: STORE_MANAGER, ADMIN, SUPER_ADMIN
- Body: [`RegisterRequest`](#registerrequest)
- Answer: [`RegisterResponse`](#registerresponse)

### PUT /admin/pos/registers/{registerId}

Rename or switch off a register.

- Who: STORE_MANAGER, ADMIN, SUPER_ADMIN
- Body: [`UpdateRegisterRequest`](#updateregisterrequest)
- Answer: [`RegisterResponse`](#registerresponse)

### GET /admin/pos/shifts

Search shifts. Sortable: openedAt, closedAt.

- Who: STORE_MANAGER, ADMIN, SUPER_ADMIN
- Query: `storeId` `string`, `status` `"OPEN" | "CLOSED"`, `page` `number`, `size` `number`, `sort` `string[]`
- Answer: [`PageResponseShiftResponse`](#pageresponseshiftresponse)

### GET /admin/pos/shifts/{shiftId}/sales

Sales of a shift.

- Who: STORE_MANAGER, ADMIN, SUPER_ADMIN
- Query: `page` `number`, `size` `number`, `sort` `string[]`
- Answer: [`PageResponseSaleResponse`](#pageresponsesaleresponse)

## POS sales

### GET /pos/scan/{code}

Look up a scanned barcode or SKU. The price QR holds the SKU, for example ZL-JA-005. The price is read now.

- Who: CASHIER, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Answer: [`ScanResponse`](#scanresponse)
- Used in: [services/pos.service.ts](../../src/services/pos.service.ts)

### GET /pos/products

Search products by name. Also by SKU or barcode. One row per size, with the till price.

- Who: CASHIER, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Query: `q` (required) `string`, `page` `number`, `size` `number`, `sort` `string[]`
- Answer: [`PageResponseScanResponse`](#pageresponsescanresponse)
- Used in: [services/pos.service.ts](../../src/services/pos.service.ts)

### POST /pos/quote

Totals before payment. Line sums, discounts, total and its riel amount. Saves nothing. A CASHIER can take up to 20% off a line (DISCOUNT_LIMIT_EXCEEDED).

- Who: CASHIER, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Body: [`SaleQuoteRequest`](#salequoterequest)
- Answer: [`SaleQuoteResponse`](#salequoteresponse)
- Used in: [services/pos.service.ts](../../src/services/pos.service.ts)

### POST /pos/sales

Start a sale. Creates the order; the answer has the total. Needs an Idempotency-Key header.

- Who: CASHIER, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Header: `Idempotency-Key` `string`
- Body: [`CreateSaleRequest`](#createsalerequest)
- Answer: [`SaleResponse`](#saleresponse)
- Used in: [services/pos.service.ts](../../src/services/pos.service.ts)

### POST /pos/sales/{saleId}/cash

Take cash. Dollar and riel notes together. Returns the change in USD and in KHR; give one of them. Safe to repeat.

- Who: CASHIER, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Body: [`CashPaymentRequest`](#cashpaymentrequest)
- Answer: [`SaleResponse`](#saleresponse)
- Used in: [services/pos.service.ts](../../src/services/pos.service.ts)

### POST /pos/sales/{saleId}/payment

Start a KHQR, ABA PayWay or card payment. KHQR: show action.qr with both amounts until expiresAt, then call this again for a new code.

- Who: CASHIER, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Answer: [`SalePaymentResponse`](#salepaymentresponse)
- Used in: [services/pos.service.ts](../../src/services/pos.service.ts)

### PUT /pos/sales/{saleId}/payment-method

Switch between KHQR and cash. Same order, same stock. To cash, Bakong is asked first: ALREADY_PAID, or KHQR_NOT_CHECKED when it does not answer.

- Who: CASHIER, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Body: [`ChangePaymentMethodRequest`](#changepaymentmethodrequest)
- Answer: [`SaleResponse`](#saleresponse)
- Used in: [services/pos.service.ts](../../src/services/pos.service.ts)

### POST /pos/sales/{saleId}/check-payment

Check payment. Asks Bakong now. The sale is PAID when the money is in.

- Who: CASHIER, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Answer: [`SaleResponse`](#saleresponse)
- Used in: [services/pos.service.ts](../../src/services/pos.service.ts)

### GET /pos/sales/{saleId}

Get a sale. PAID once the money is in, COMPLETED once the stock is booked. CANCELLED after cash was taken means: hand the cash back.

- Who: CASHIER, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Answer: [`SaleResponse`](#saleresponse)
- Used in: [services/pos.service.ts](../../src/services/pos.service.ts)

### GET /pos/sales/{saleId}/receipt

Receipt as PDF (80 mm).

- Who: CASHIER, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Answer: `string` as application/pdf
- Used in: [services/pos.service.ts](../../src/services/pos.service.ts)

### POST /pos/sales/{saleId}/cash/quote

Change for these notes. What the notes are worth and the change in USD and in KHR. Saves nothing, so ask again after every note. The sale stays open until POST /cash.

**Not on backend branch `main`**, only on branch `web` (commit 6a138d4). The app needs it.

- Who: CASHIER, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Body: [`CashPaymentRequest`](#cashpaymentrequest)
- Answer: [`CashQuoteResponse`](#cashquoteresponse)
- Used in: [services/pos.service.ts](../../src/services/pos.service.ts)

## POS shifts

### GET /pos/registers

Registers of a store.

- Who: CASHIER, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Query: `storeId` `string`
- Answer: [`RegisterResponse[]`](#registerresponse)

### GET /pos/shifts/current

My open shift. 409 NO_OPEN_SHIFT when there is none.

- Who: CASHIER, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Answer: [`ShiftResponse`](#shiftresponse)

### POST /pos/shifts

Open a shift. Publishes ShiftOpened.

- Who: CASHIER, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Body: [`OpenShiftRequest`](#openshiftrequest)
- Answer: [`ShiftResponse`](#shiftresponse)

### POST /pos/shifts/{shiftId}/close

Count the drawer and close. Publishes ShiftClosed with the difference.

- Who: CASHIER, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Body: [`CloseShiftRequest`](#closeshiftrequest)
- Answer: [`ShiftResponse`](#shiftresponse)

### POST /pos/shifts/{shiftId}/cash-movements

Put money in or take it out of the drawer.

- Who: CASHIER, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Body: [`CashMovementRequest`](#cashmovementrequest)
- Answer: [`CashMovementResponse`](#cashmovementresponse)

### GET /pos/shifts/{shiftId}/cash-movements

Cash movements of a shift.

- Who: CASHIER, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Answer: [`CashMovementResponse[]`](#cashmovementresponse)

## Data types

### CashMovementRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `type` | `"IN" \| "OUT" \| "REFUND"` | yes |  |
| `amount` | `number` | yes |  |
| `reason` | `string` | yes |  |

### CashMovementResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `type` | `"IN" \| "OUT" \| "REFUND"` |  |  |
| `amount` | `number` |  |  |
| `reason` | `string` |  |  |
| `createdAt` | `string` |  | date-time |
| `createdBy` | `string` |  |  |

### CashPaymentRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `receivedUsd` | `number` | no | example `100` |
| `receivedKhr` | `number` | no | example `287400` |
| `received` | `number` | no |  |

### CashQuoteResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `enough` | `boolean` |  |  |
| `valueUsd` | `number` |  |  |
| `valueKhr` | `number` |  |  |
| `changeUsd` | `number` |  |  |
| `changeKhr` | `number` |  |  |

### ChangePaymentMethodRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `paymentMethod` | `"KHQR" \| "ABA_PAYWAY" \| "CARD" \| "CASH"` | yes |  |

### CloseShiftRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `countedCash` | `number` | yes | example `231.5` |
| `note` | `string` | no |  |

### CreateSaleRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `items` | `SaleItemRequest[]` | yes |  |
| `paymentMethod` | `"KHQR" \| "ABA_PAYWAY" \| "CARD" \| "CASH"` | yes |  |
| `customerId` | `string` | no | uuid |

### LineDiscountRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `type` | `"PERCENT" \| "FIXED"` | yes |  |
| `value` | `number` | yes | example `10` |

### OpenShiftRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `registerId` | `string` | yes | uuid |
| `currency` | `"USD" \| "KHR"` | yes |  |
| `openingFloat` | `number` | yes | example `50` |

### PageResponseSaleResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `content` | `SaleResponse[]` |  |  |
| `page` | `number` |  |  |
| `size` | `number` |  |  |
| `totalElements` | `number` |  |  |
| `totalPages` | `number` |  |  |
| `first` | `boolean` |  |  |
| `last` | `boolean` |  |  |

### PageResponseScanResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `content` | `ScanResponse[]` |  |  |
| `page` | `number` |  |  |
| `size` | `number` |  |  |
| `totalElements` | `number` |  |  |
| `totalPages` | `number` |  |  |
| `first` | `boolean` |  |  |
| `last` | `boolean` |  |  |

### PageResponseShiftResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `content` | `ShiftResponse[]` |  |  |
| `page` | `number` |  |  |
| `size` | `number` |  |  |
| `totalElements` | `number` |  |  |
| `totalPages` | `number` |  |  |
| `first` | `boolean` |  |  |
| `last` | `boolean` |  |  |

### RegisterRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `storeId` | `string` | no | uuid |
| `code` | `string` | yes | example `R1` |
| `name` | `string` | yes | example `Front till` |

### RegisterResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `storeId` | `string` |  | uuid |
| `code` | `string` |  |  |
| `name` | `string` |  |  |
| `active` | `boolean` |  |  |

### SaleItemRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `variantId` | `string` | yes | uuid |
| `quantity` | `number` | yes |  |
| `discount` | `LineDiscountRequest` | no |  |

### SaleLineResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `variantId` | `string` |  | uuid |
| `sku` | `string` |  |  |
| `name` | `string` |  |  |
| `quantity` | `number` |  |  |
| `unitPrice` | `number` |  |  |
| `discount` | `number` |  |  |
| `lineTotal` | `number` |  |  |
| `staffDiscount` | `StaffDiscountResponse` |  |  |

### SalePaymentResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `sale` | `SaleResponse` |  |  |
| `action` | `map of unknown` |  |  |
| `amountUsd` | `number` |  |  |
| `amountKhr` | `number` |  |  |
| `exchangeRate` | `number` |  |  |
| `expiresAt` | `string` |  | date-time |

### SaleQuoteRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `items` | `SaleItemRequest[]` | yes |  |
| `customerId` | `string` | no | uuid |

### SaleQuoteResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `currency` | `"USD" \| "KHR"` |  |  |
| `lines` | `SaleLineResponse[]` |  |  |
| `subtotal` | `number` |  |  |
| `discountTotal` | `number` |  |  |
| `grandTotal` | `number` |  |  |
| `exchangeRate` | `number` |  |  |
| `grandTotalKhr` | `number` |  |  |

### SaleResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `shiftId` | `string` |  | uuid |
| `storeId` | `string` |  | uuid |
| `orderId` | `string` |  | uuid |
| `orderNumber` | `string` |  |  |
| `status` | `"OPEN" \| "PAID" \| "COMPLETED" \| "CANCELLED"` |  |  |
| `paymentMethod` | `"KHQR" \| "ABA_PAYWAY" \| "CARD" \| "CASH"` |  |  |
| `currency` | `"USD" \| "KHR"` |  |  |
| `lines` | `SaleLineResponse[]` |  |  |
| `subtotal` | `number` |  |  |
| `discountTotal` | `number` |  |  |
| `grandTotal` | `number` |  |  |
| `cashReceived` | `number` |  |  |
| `change` | `number` |  |  |
| `receivedUsd` | `number` |  |  |
| `receivedKhr` | `number` |  |  |
| `exchangeRate` | `number` |  |  |
| `changeUsd` | `number` |  |  |
| `changeKhr` | `number` |  |  |
| `paidAt` | `string` |  | date-time |
| `cancelReason` | `string` |  |  |
| `createdAt` | `string` |  | date-time |

### ScanResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `variantId` | `string` |  | uuid |
| `sku` | `string` |  |  |
| `barcode` | `string` |  |  |
| `productName` | `string` |  |  |
| `attributes` | `map of string` |  |  |
| `imageId` | `string` |  | uuid |
| `currency` | `"USD" \| "KHR"` |  |  |
| `price` | `number` |  |  |
| `compareAtPrice` | `number` |  |  |

### ShiftResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `storeId` | `string` |  | uuid |
| `registerId` | `string` |  | uuid |
| `cashierId` | `string` |  |  |
| `status` | `"OPEN" \| "CLOSED"` |  |  |
| `currency` | `"USD" \| "KHR"` |  |  |
| `openingFloat` | `number` |  |  |
| `expectedCash` | `number` |  |  |
| `countedCash` | `number` |  |  |
| `difference` | `number` |  |  |
| `note` | `string` |  |  |
| `openedAt` | `string` |  | date-time |
| `closedAt` | `string` |  | date-time |
| `notCounted` | `boolean` |  |  |

### StaffDiscountResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `type` | `"PERCENT" \| "FIXED"` |  |  |
| `value` | `number` |  |  |
| `amount` | `number` |  |  |
| `staffId` | `string` |  |  |

### UpdateRegisterRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `name` | `string` | yes |  |
| `active` | `boolean` | yes |  |

## Error codes of this service

| Code | HTTP | Meaning |
| --- | --- | --- |
| `REGISTER_NOT_FOUND` | 404 | Register not found |
| `REGISTER_CODE_EXISTS` | 409 | Register code is already used in this store |
| `REGISTER_INACTIVE` | 422 | Register is not active |
| `SHIFT_NOT_FOUND` | 404 | Shift not found |
| `SHIFT_ALREADY_OPEN` | 409 | You already have an open shift |
| `NO_OPEN_SHIFT` | 409 | Open a shift first |
| `SHIFT_CLOSED` | 409 | The shift is closed |
| `NOT_YOUR_SHIFT` | 403 | Another cashier's shift |
| `NOT_YOUR_SALE` | 403 | Another cashier's sale |
| `SALE_NOT_FOUND` | 404 | Sale not found |
| `SALE_NOT_OPEN` | 409 | The sale is not waiting for payment |
| `ALREADY_PAID` | 409 | The customer has already paid |
| `EXCHANGE_RATE_NOT_SET` | 422 | No exchange rate is set, so only one currency can be taken |
| `SALE_NOT_PAID` | 409 | The sale is not paid yet |
| `WRONG_PAYMENT_METHOD` | 422 | The sale uses another payment method |
| `NOT_ENOUGH_CASH` | 422 | The cash received does not cover the total |
| `WRONG_CURRENCY` | 422 | The items are priced in another currency than the drawer |
| `NOT_FOR_SALE` | 422 | An item has no price in this store |

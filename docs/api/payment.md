# Payments and refunds (payment-service)

All paths start with `/api/v1`. General rules: [README.md](README.md).

## Admin payments

### GET /admin/payments

Search payments. Sortable: createdAt, amount, status, paidAt.

- Who: CASHIER, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Query: `storeId` `string`, `status` `"PENDING" | "SUCCEEDED" | "FAILED" | "CANCELLED"`, `method` `"KHQR" | "ABA_PAYWAY" | "CARD" | "CASH"`, `page` `number`, `size` `number`, `sort` `string[]`
- Answer: [`PageResponsePaymentResponse`](#pageresponsepaymentresponse)

### GET /admin/payments/orders/{orderId}

Payment of an order.

- Who: CASHIER, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Answer: [`PaymentResponse`](#paymentresponse)

### PUT /admin/payments/orders/{orderId}/method

Switch an unpaid payment between KHQR and cash. Called by pos-service. Before cash, Bakong is asked about every code shown: 409 ALREADY_PAID, or KHQR_NOT_CHECKED when Bakong does not answer.

- Who: CASHIER, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Body: [`ChangeMethodRequest`](#changemethodrequest)
- Answer: [`PaymentResponse`](#paymentresponse)

### POST /admin/payments/orders/{orderId}/cash

Confirm that cash was received. Safe to repeat. 404 for a moment after the order was created, until the OrderCreated event arrives.

- Who: CASHIER, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Answer: [`PaymentResponse`](#paymentresponse)

## Admin refunds

### GET /admin/refunds

Search refunds. status=MANUAL lists refunds that someone still has to transfer.

- Who: STORE_MANAGER, ADMIN, SUPER_ADMIN
- Query: `status` `"PENDING" | "MANUAL" | "COMPLETED" | "FAILED"`, `orderId` `string`, `page` `number`, `size` `number`, `sort` `string[]`
- Answer: [`PageResponseRefundResponse`](#pageresponserefundresponse)

### POST /admin/refunds

Refund all or part of a payment. Needs an Idempotency-Key header.

- Who: STORE_MANAGER, ADMIN, SUPER_ADMIN
- Header: `Idempotency-Key` `string`
- Body: [`CreateRefundRequest`](#createrefundrequest)
- Answer: [`RefundResponse`](#refundresponse)

### POST /admin/refunds/{refundId}/complete

Record that a MANUAL refund was sent. Publishes RefundCompleted.

- Who: STORE_MANAGER, ADMIN, SUPER_ADMIN
- Body: [`CompleteRefundRequest`](#completerefundrequest)
- Answer: [`RefundResponse`](#refundresponse)

## Payment simulator

### POST /admin/payments/orders/{orderId}/simulate-success

Pretend the customer paid.

- Who: ADMIN, SUPER_ADMIN
- Answer: [`PaymentResponse`](#paymentresponse)

## Payments

### GET /payments/orders/{orderId}

Payment status of my order.

- Who: signed in
- Answer: [`PaymentResponse`](#paymentresponse)

### POST /payments/orders/{orderId}/initiate

Start paying. For KHQR the answer has the QR text to show. Repeating the call returns the same code until action.expiresAt, then a new one. 404 for a moment after checkout, until the OrderCreated event arrives.

- Who: signed in
- Answer: [`InitiatedPaymentResponse`](#initiatedpaymentresponse)
- Used in: [services/checkout.service.ts](../../src/services/checkout.service.ts)

### POST /payments/orders/{orderId}/check

I have paid. Asks the provider now instead of waiting for the next poll.

- Who: signed in
- Answer: [`PaymentResponse`](#paymentresponse)
- Used in: [services/checkout.service.ts](../../src/services/checkout.service.ts)

## Payment webhooks

### POST /payments/webhooks/aba

ABA PayWay callback.

- Who: no login
- Header: `X-PayWay-HMAC-SHA512` `string`
- Body: `string`
- Answer: empty

### POST /payments/webhooks/stripe

Stripe event.

- Who: no login
- Header: `Stripe-Signature` `string`
- Body: `string`
- Answer: empty

## Data types

### ChangeMethodRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `method` | `"KHQR" \| "ABA_PAYWAY" \| "CARD" \| "CASH"` | yes |  |

### CompleteRefundRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `reference` | `string` | yes | example `TRF-99812` |

### CreateRefundRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `orderId` | `string` | yes | uuid |
| `amount` | `number` | no |  |
| `reason` | `string` | yes | example `Wrong size` |
| `refundRequestId` | `string` | no | uuid |

### InitiatedPaymentResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `payment` | `PaymentResponse` |  |  |
| `action` | `PaymentAction` |  |  |

### PageResponsePaymentResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `content` | `PaymentResponse[]` |  |  |
| `page` | `number` |  |  |
| `size` | `number` |  |  |
| `totalElements` | `number` |  |  |
| `totalPages` | `number` |  |  |
| `first` | `boolean` |  |  |
| `last` | `boolean` |  |  |

### PageResponseRefundResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `content` | `RefundResponse[]` |  |  |
| `page` | `number` |  |  |
| `size` | `number` |  |  |
| `totalElements` | `number` |  |  |
| `totalPages` | `number` |  |  |
| `first` | `boolean` |  |  |
| `last` | `boolean` |  |  |

### PaymentAction

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `type` | `"KHQR" \| "FORM" \| "CARD" \| "CASH"` |  |  |
| `qr` | `string` |  |  |
| `md5` | `string` |  |  |
| `url` | `string` |  |  |
| `fields` | `map of string` |  |  |
| `clientSecret` | `string` |  |  |
| `expiresAt` | `string` |  | date-time |

### PaymentResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `orderId` | `string` |  | uuid |
| `orderNumber` | `string` |  |  |
| `storeId` | `string` |  | uuid |
| `method` | `"KHQR" \| "ABA_PAYWAY" \| "CARD" \| "CASH"` |  |  |
| `status` | `"PENDING" \| "SUCCEEDED" \| "FAILED" \| "CANCELLED"` |  |  |
| `amount` | `number` |  |  |
| `currency` | `"USD" \| "KHR"` |  |  |
| `refundedAmount` | `number` |  |  |
| `providerReference` | `string` |  |  |
| `expiresAt` | `string` |  | date-time |
| `paidAt` | `string` |  | date-time |
| `failureReason` | `string` |  |  |
| `createdAt` | `string` |  | date-time |

### RefundResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `paymentId` | `string` |  | uuid |
| `orderId` | `string` |  | uuid |
| `amount` | `number` |  |  |
| `currency` | `"USD" \| "KHR"` |  |  |
| `reason` | `string` |  |  |
| `status` | `"PENDING" \| "MANUAL" \| "COMPLETED" \| "FAILED"` |  |  |
| `automatic` | `boolean` |  |  |
| `extra` | `boolean` |  |  |
| `providerReference` | `string` |  |  |
| `completedAt` | `string` |  | date-time |
| `failureReason` | `string` |  |  |
| `createdAt` | `string` |  | date-time |

## Error codes of this service

| Code | HTTP | Meaning |
| --- | --- | --- |
| `PAYMENT_NOT_FOUND` | 404 | Payment not found |
| `REFUND_NOT_FOUND` | 404 | Refund not found |
| `PAYMENT_NOT_OPEN` | 409 | The payment can no longer be paid |
| `PAYMENT_EXPIRED` | 409 | The time to pay has run out |
| `WRONG_PAYMENT_METHOD` | 422 | The order uses another payment method |
| `ALREADY_PAID` | 409 | The customer has already paid |
| `KHQR_NOT_CHECKED` | 409 | Bakong could not be asked whether the KHQR was paid |
| `METHOD_NOT_CONFIGURED` | 503 | This payment method is not set up |
| `PROVIDER_UNAVAILABLE` | 503 | The payment provider is unavailable |
| `INVALID_SIGNATURE` | 401 | Webhook signature is not valid |
| `REFUND_NOT_ALLOWED` | 422 | This payment cannot be refunded by that amount |
| `INVALID_REFUND_STATUS` | 409 | The refund is not waiting for a manual transfer |

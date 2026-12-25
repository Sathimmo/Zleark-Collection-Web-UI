# Checkout, orders, refund requests (order-service)

All paths start with `/api/v1`. General rules: [README.md](README.md).

## Admin orders

### GET /admin/orders

Search orders. Sortable: createdAt, grandTotal, status, orderNumber.

- Who: CASHIER, STORE_MANAGER, INVENTORY_CLERK, ADMIN, SUPER_ADMIN
- Query: `storeId` `string`, `status` `"PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED"`, `channel` `"ONLINE" | "POS"`, `orderNumber` `string`, `page` `number`, `size` `number`, `sort` `string[]`
- Answer: [`PageResponseOrderResponse`](#pageresponseorderresponse)
- Used in: [services/orders.service.ts](../../src/services/orders.service.ts)

### GET /admin/orders/board

The Orders page. Paid online orders of one tab, and the count of every tab. TO_PACK: to pack, or packed and not sent. ON_THE_WAY: sent, or ready for pick up in the shop. REFUNDS: requests that are not finished.

- Who: CASHIER, STORE_MANAGER, INVENTORY_CLERK, ADMIN, SUPER_ADMIN
- Query: `tab` `"TO_PACK" | "ON_THE_WAY" | "DONE" | "REFUNDS"`, `page` `number`, `size` `number`, `sort` `string[]`
- Answer: [`OrderBoardResponse`](#orderboardresponse)
- Used in: [services/orders.service.ts](../../src/services/orders.service.ts)

### POST /admin/orders/{orderId}/pack

Packed. A delivery can be sent now; a pick up is ready for the customer.

- Who: CASHIER, STORE_MANAGER, INVENTORY_CLERK, ADMIN, SUPER_ADMIN
- Answer: [`OrderResponse`](#orderresponse)
- Used in: [services/orders.service.ts](../../src/services/orders.service.ts)

### POST /admin/orders/{orderId}/send

On the way. Hands the parcel to a carrier, or to the shop's own driver without one.

- Who: CASHIER, STORE_MANAGER, INVENTORY_CLERK, ADMIN, SUPER_ADMIN
- Body: [`SendOrderRequest`](#sendorderrequest)
- Answer: [`OrderResponse`](#orderresponse)
- Used in: [services/orders.service.ts](../../src/services/orders.service.ts)

### POST /admin/orders/{orderId}/deliver

Done. Delivered, or picked up in the shop.

- Who: CASHIER, STORE_MANAGER, INVENTORY_CLERK, ADMIN, SUPER_ADMIN
- Answer: [`OrderResponse`](#orderresponse)
- Used in: [services/orders.service.ts](../../src/services/orders.service.ts)

### GET /admin/orders/{orderId}

Get an order.

- Who: CASHIER, STORE_MANAGER, INVENTORY_CLERK, ADMIN, SUPER_ADMIN
- Answer: [`OrderResponse`](#orderresponse)
- Used in: [services/orders.service.ts](../../src/services/orders.service.ts)

### POST /admin/orders/pos/quote

Totals of a POS order. Called by pos-service before payment. Saves nothing.

- Who: CASHIER, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Body: [`PosQuoteRequest`](#posquoterequest)
- Answer: [`QuoteResponse`](#quoteresponse)

### POST /admin/orders/pos

Create a POS order. Called by pos-service with the cashier's token. Prices come from pricing-service (channel POS).

- Who: CASHIER, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Header: `Idempotency-Key` `string`
- Body: [`PosOrderRequest`](#posorderrequest)
- Answer: [`OrderResponse`](#orderresponse)

### POST /admin/orders/{orderId}/cancel

Cancel an order. Stock goes back; a paid order is refunded by payment-service.

- Who: STORE_MANAGER, ADMIN, SUPER_ADMIN
- Body: [`CancelOrderRequest`](#cancelorderrequest)
- Answer: [`OrderResponse`](#orderresponse)

### POST /admin/orders/{orderId}/complete

Complete a confirmed order. For pickups; deliveries complete when the parcel arrives.

- Who: CASHIER, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Answer: [`OrderResponse`](#orderresponse)

## Admin refund requests

### GET /admin/refund-requests

Refund requests. Newest first.

- Who: CASHIER, STORE_MANAGER, INVENTORY_CLERK, ADMIN, SUPER_ADMIN
- Query: `status` `"WAITING" | "APPROVED" | "REFUSED" | "REFUNDED"`, `page` `number`, `size` `number`, `sort` `string[]`
- Answer: [`PageResponseRefundRequestResponse`](#pageresponserefundrequestresponse)
- Used in: [services/orders.service.ts](../../src/services/orders.service.ts)

### POST /admin/refund-requests/{requestId}/approve

Approve. An order that has not left is cancelled and its stock comes back. Cards are refunded at once; a KHQR refund is sent by hand and then recorded in payment-service.

- Who: ADMIN, SUPER_ADMIN
- Body: [`ApproveRefundRequest`](#approverefundrequest)
- Answer: [`RefundRequestResponse`](#refundrequestresponse)
- Used in: [services/orders.service.ts](../../src/services/orders.service.ts)

### POST /admin/refund-requests/{requestId}/refuse

Refuse. The customer sees the reason.

- Who: ADMIN, SUPER_ADMIN
- Body: [`RefundReasonRequest`](#refundreasonrequest)
- Answer: [`RefundRequestResponse`](#refundrequestresponse)
- Used in: [services/orders.service.ts](../../src/services/orders.service.ts)

## Checkout

### POST /checkout/quote

Totals before buying. Nothing is saved or reserved.

- Who: signed in
- Body: [`CheckoutRequest`](#checkoutrequest)
- Answer: [`QuoteResponse`](#quoteresponse)
- Used in: [services/checkout.service.ts](../../src/services/checkout.service.ts)

### POST /checkout

Place the order. Needs an Idempotency-Key header. Returns a PENDING order; pay it with POST /api/v1/payments/orders/{orderId}/initiate before expiresAt.

- Who: signed in
- Header: `Idempotency-Key` `string`
- Body: [`CheckoutRequest`](#checkoutrequest)
- Answer: [`OrderResponse`](#orderresponse)
- Used in: [services/checkout.service.ts](../../src/services/checkout.service.ts)

## Orders

### GET /orders

My orders. Sortable: createdAt, grandTotal, status, orderNumber.

- Who: signed in
- Query: `page` `number`, `size` `number`, `sort` `string[]`
- Answer: [`PageResponseOrderResponse`](#pageresponseorderresponse)
- Used in: [services/checkout.service.ts](../../src/services/checkout.service.ts)

### GET /orders/{orderId}

One of my orders.

- Who: signed in
- Answer: [`OrderResponse`](#orderresponse)
- Used in: [services/checkout.service.ts](../../src/services/checkout.service.ts)

### POST /orders/{orderId}/cancel

Cancel my unpaid order.

- Who: signed in
- Body: [`CancelOrderRequest`](#cancelorderrequest)
- Answer: [`OrderResponse`](#orderresponse)
- Used in: [services/checkout.service.ts](../../src/services/checkout.service.ts)

### POST /orders/{orderId}/refund-requests

Ask for a refund. For a paid order. An admin approves or refuses it.

- Who: signed in
- Body: [`RefundReasonRequest`](#refundreasonrequest)
- Answer: [`RefundRequestResponse`](#refundrequestresponse)

### GET /orders/{orderId}/refund-requests

My refund requests of an order.

- Who: signed in
- Answer: [`RefundRequestResponse[]`](#refundrequestresponse)

## Data types

### ApproveRefundRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `amount` | `number` | no |  |
| `note` | `string` | no |  |

### CancelOrderRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `reason` | `string` | yes | example `Changed my mind` |

### CheckoutRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `storeId` | `string` | no | uuid |
| `paymentMethod` | `"KHQR" \| "ABA_PAYWAY" \| "CARD" \| "CASH"` | yes |  |
| `couponCode` | `string` | no | example `WELCOME10` |
| `delivery` | `DeliveryRequest` | no |  |

### Counts

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `toPack` | `number` |  |  |
| `onTheWay` | `number` |  |  |
| `done` | `number` |  |  |
| `refunds` | `number` |  |  |

### DeliveryRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `recipientName` | `string` | yes | example `Sok Dara` |
| `phone` | `string` | yes | example `+85512345678` |
| `line` | `string` | yes | example `#12, St. 271` |
| `district` | `string` | yes | example `Toul Kork` |
| `province` | `string` | yes | example `Phnom Penh` |

### LineDiscountRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `type` | `"PERCENT" \| "FIXED"` | yes |  |
| `value` | `number` | yes | example `10` |

### OrderBoardResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `tab` | `"TO_PACK" \| "ON_THE_WAY" \| "DONE" \| "REFUNDS"` |  |  |
| `counts` | `Counts` |  |  |
| `orders` | `PageResponseRow` |  |  |

### OrderLineResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `variantId` | `string` |  | uuid |
| `productId` | `string` |  | uuid |
| `sku` | `string` |  |  |
| `productName` | `string` |  |  |
| `quantity` | `number` |  |  |
| `unitPrice` | `number` |  |  |
| `discount` | `number` |  |  |
| `lineTotal` | `number` |  |  |
| `staffDiscount` | `StaffDiscountResponse` |  |  |

### OrderResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `orderNumber` | `string` |  |  |
| `customerId` | `string` |  | uuid |
| `storeId` | `string` |  | uuid |
| `channel` | `"ONLINE" \| "POS"` |  |  |
| `status` | `"PENDING" \| "CONFIRMED" \| "COMPLETED" \| "CANCELLED"` |  |  |
| `paymentMethod` | `"KHQR" \| "ABA_PAYWAY" \| "CARD" \| "CASH"` |  |  |
| `currency` | `"USD" \| "KHR"` |  |  |
| `lines` | `OrderLineResponse[]` |  |  |
| `subtotal` | `number` |  |  |
| `discountTotal` | `number` |  |  |
| `shippingFee` | `number` |  |  |
| `grandTotal` | `number` |  |  |
| `refundedTotal` | `number` |  |  |
| `couponCode` | `string` |  |  |
| `stockReserved` | `boolean` |  |  |
| `paid` | `boolean` |  |  |
| `delivery` | `boolean` |  |  |
| `recipientName` | `string` |  |  |
| `recipientPhone` | `string` |  |  |
| `addressLine` | `string` |  |  |
| `district` | `string` |  |  |
| `province` | `string` |  |  |
| `expiresAt` | `string` |  | date-time |
| `confirmedAt` | `string` |  | date-time |
| `packedAt` | `string` |  | date-time |
| `sentAt` | `string` |  | date-time |
| `completedAt` | `string` |  | date-time |
| `cancelledAt` | `string` |  | date-time |
| `cancelReason` | `string` |  |  |
| `createdAt` | `string` |  | date-time |

### PageResponseOrderResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `content` | `OrderResponse[]` |  |  |
| `page` | `number` |  |  |
| `size` | `number` |  |  |
| `totalElements` | `number` |  |  |
| `totalPages` | `number` |  |  |
| `first` | `boolean` |  |  |
| `last` | `boolean` |  |  |

### PageResponseRefundRequestResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `content` | `RefundRequestResponse[]` | no |  |
| `page` | `number` | no |  |
| `size` | `number` | no |  |
| `totalElements` | `number` | no |  |
| `totalPages` | `number` | no |  |
| `first` | `boolean` | no |  |
| `last` | `boolean` | no |  |

### PageResponseRow

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `content` | `Row[]` |  |  |
| `page` | `number` |  |  |
| `size` | `number` |  |  |
| `totalElements` | `number` |  |  |
| `totalPages` | `number` |  |  |
| `first` | `boolean` |  |  |
| `last` | `boolean` |  |  |

### PosItemRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `variantId` | `string` | yes | uuid |
| `quantity` | `number` | yes |  |
| `discount` | `LineDiscountRequest` | no |  |

### PosOrderRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `storeId` | `string` | no | uuid |
| `customerId` | `string` | no | uuid |
| `items` | `PosItemRequest[]` | yes |  |
| `paymentMethod` | `"KHQR" \| "ABA_PAYWAY" \| "CARD" \| "CASH"` | yes |  |

### PosQuoteRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `storeId` | `string` | no | uuid |
| `customerId` | `string` | no | uuid |
| `items` | `PosItemRequest[]` | yes |  |

### QuoteResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `currency` | `"USD" \| "KHR"` |  |  |
| `lines` | `OrderLineResponse[]` |  |  |
| `subtotal` | `number` |  |  |
| `discountTotal` | `number` |  |  |
| `shippingFee` | `number` |  |  |
| `grandTotal` | `number` |  |  |
| `couponCode` | `string` |  |  |
| `deliveryZoneId` | `string` |  | uuid |

### RefundReasonRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `reason` | `string` | yes | example `Wrong size` |

### RefundRequestResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` | no | uuid |
| `orderId` | `string` | no | uuid |
| `orderNumber` | `string` | no |  |
| `status` | `"WAITING" \| "APPROVED" \| "REFUSED" \| "REFUNDED"` | no |  |
| `reason` | `string` | no |  |
| `amount` | `number` | no |  |
| `orderTotal` | `number` | no |  |
| `currency` | `"USD" \| "KHR"` | no |  |
| `requestedAt` | `string` | no | date-time |
| `decidedBy` | `string` | no |  |
| `decidedAt` | `string` | no | date-time |
| `decisionNote` | `string` | no |  |

### Row

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `orderNumber` | `string` |  |  |
| `step` | `"TO_PACK" \| "PACKED" \| "ON_THE_WAY" \| "READY_FOR_PICKUP" \| "DONE" \| "REFUND_WAITING" \| "REFUND_APPROVED"` |  |  |
| `delivery` | `boolean` |  |  |
| `recipientName` | `string` |  |  |
| `recipientPhone` | `string` |  |  |
| `district` | `string` |  |  |
| `province` | `string` |  |  |
| `pieces` | `number` |  |  |
| `lines` | `OrderLineResponse[]` |  |  |
| `grandTotal` | `number` |  |  |
| `currency` | `"USD" \| "KHR"` |  |  |
| `paymentMethod` | `"KHQR" \| "ABA_PAYWAY" \| "CARD" \| "CASH"` |  |  |
| `createdAt` | `string` |  | date-time |
| `packedAt` | `string` |  | date-time |
| `sentAt` | `string` |  | date-time |
| `refundRequest` | `RefundRequestResponse` |  |  |

### SendOrderRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `carrier` | `string` | no | example `J&T Express` |
| `trackingNumber` | `string` | no | example `JT0012345678` |

### StaffDiscountResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `type` | `"PERCENT" \| "FIXED"` |  |  |
| `value` | `number` |  |  |
| `amount` | `number` |  |  |
| `staffId` | `string` |  |  |

## Error codes of this service

| Code | HTTP | Meaning |
| --- | --- | --- |
| `ORDER_NOT_FOUND` | 404 | Order not found |
| `CART_EMPTY` | 422 | The cart is empty |
| `ITEM_NOT_AVAILABLE` | 422 | Some items are no longer sold |
| `PRICE_NOT_AVAILABLE` | 422 | Some items have no price |
| `MIXED_CURRENCIES` | 422 | All items must have the same currency |
| `TOTAL_NOT_PAYABLE` | 422 | The order total must be above zero |
| `PAYMENT_METHOD_NOT_ALLOWED` | 422 | Payment method is not allowed for this channel |
| `INVALID_DISCOUNT` | 422 | The discount is not valid |
| `DISCOUNT_ABOVE_LINE_TOTAL` | 422 | The discount is more than the line total |
| `DISCOUNT_LIMIT_EXCEEDED` | 403 | The discount is above your limit |
| `DUPLICATE_DISCOUNTED_ITEM` | 422 | A discounted product is listed twice |
| `NOT_PACKED` | 409 | Pack the order first |
| `NOT_SENT` | 409 | The order was not sent yet |
| `REFUND_IN_PROGRESS` | 409 | The customer asked for a refund |
| `REFUND_NOT_ALLOWED` | 422 | This order cannot be refunded by that amount |
| `REFUND_REQUEST_NOT_FOUND` | 404 | Refund request not found |
| `REFUND_REQUEST_DECIDED` | 409 | The refund request was already decided |
| `INVALID_ORDER_STATUS` | 409 | The order is not in the right status |

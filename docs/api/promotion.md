# Discounts and coupons (promotion-service)

All paths start with `/api/v1`. General rules: [README.md](README.md).

## Admin coupons

### GET /admin/coupons

Search coupons. code matches the beginning.

- Who: CASHIER, STORE_MANAGER, INVENTORY_CLERK, ADMIN, SUPER_ADMIN
- Query: `active` `boolean`, `code` `string`, `page` `number`, `size` `number`, `sort` `string[]`
- Answer: [`PageResponseCouponResponse`](#pageresponsecouponresponse)

### POST /admin/coupons

Create a coupon.

- Who: ADMIN, SUPER_ADMIN
- Body: [`CouponRequest`](#couponrequest)
- Answer: [`CouponResponse`](#couponresponse)

### PUT /admin/coupons/{couponId}

Change a coupon. The code stays. active=false stops it.

- Who: ADMIN, SUPER_ADMIN
- Body: [`CouponRequest`](#couponrequest)
- Answer: [`CouponResponse`](#couponresponse)

## Admin promotions

### GET /admin/promotions

List promotions. Sortable: startsAt, endsAt, name, createdAt.

- Who: CASHIER, STORE_MANAGER, INVENTORY_CLERK, ADMIN, SUPER_ADMIN
- Query: `page` `number`, `size` `number`, `sort` `string[]`
- Answer: [`PageResponsePromotionResponse`](#pageresponsepromotionresponse)

### GET /admin/promotions/{promotionId}

Get a promotion.

- Who: CASHIER, STORE_MANAGER, INVENTORY_CLERK, ADMIN, SUPER_ADMIN
- Answer: [`PromotionResponse`](#promotionresponse)

### POST /admin/promotions

Create a promotion. maxUnits makes it a flash sale.

- Who: ADMIN, SUPER_ADMIN
- Body: [`PromotionRequest`](#promotionrequest)
- Answer: [`PromotionResponse`](#promotionresponse)

### PUT /admin/promotions/{promotionId}

Replace a promotion. active=false stops it.

- Who: ADMIN, SUPER_ADMIN
- Body: [`PromotionRequest`](#promotionrequest)
- Answer: [`PromotionResponse`](#promotionresponse)

## Coupons

### GET /coupons/mine

My unused vouchers.

- Who: signed in
- Answer: [`CouponResponse[]`](#couponresponse)

## Promotions

### GET /promotions/active

Promotions running now.

- Who: signed in
- Query: `channel` `"ONLINE" | "POS"`
- Answer: [`PromotionResponse[]`](#promotionresponse)

### POST /promotions/evaluate

Discounts for a list of items. Used by order-service. Changes nothing; 422 COUPON_INVALID explains why a coupon cannot be used.

- Who: signed in
- Body: [`EvaluateRequest`](#evaluaterequest)
- Answer: [`EvaluateResponse`](#evaluateresponse)

## Data types

### CouponRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `code` | `string` | yes | example `WELCOME10` |
| `discountType` | `"PERCENT" \| "FIXED"` | yes |  |
| `discountValue` | `number` | yes |  |
| `currency` | `"USD" \| "KHR"` | yes |  |
| `minSubtotal` | `number` | no |  |
| `maxDiscount` | `number` | no |  |
| `maxRedemptions` | `number` | no |  |
| `maxPerCustomer` | `number` | no |  |
| `startsAt` | `string` | yes | date-time |
| `endsAt` | `string` | no | date-time |
| `active` | `boolean` | no |  |

### CouponResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `code` | `string` |  |  |
| `discountType` | `"PERCENT" \| "FIXED"` |  |  |
| `discountValue` | `number` |  |  |
| `currency` | `"USD" \| "KHR"` |  |  |
| `minSubtotal` | `number` |  |  |
| `maxDiscount` | `number` |  |  |
| `maxRedemptions` | `number` |  |  |
| `maxPerCustomer` | `number` |  |  |
| `redeemedCount` | `number` |  |  |
| `customerId` | `string` |  | uuid |
| `startsAt` | `string` |  | date-time |
| `endsAt` | `string` |  | date-time |
| `active` | `boolean` |  |  |

### EvaluateLine

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `variantId` | `string` | yes | uuid |
| `productId` | `string` |  | uuid |
| `quantity` | `number` | yes |  |
| `unitPrice` | `number` | yes |  |

### EvaluateRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `customerId` | `string` | no | uuid |
| `channel` | `"ONLINE" \| "POS"` | yes |  |
| `currency` | `"USD" \| "KHR"` | yes |  |
| `couponCode` | `string` | no |  |
| `lines` | `EvaluateLine[]` | yes |  |

### EvaluateResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `lines` | `LineDiscount[]` |  |  |
| `couponCode` | `string` |  |  |
| `couponDiscount` | `number` |  |  |

### LineDiscount

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `variantId` | `string` |  | uuid |
| `discount` | `number` |  |  |
| `promotionId` | `string` |  | uuid |

### PageResponseCouponResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `content` | `CouponResponse[]` |  |  |
| `page` | `number` |  |  |
| `size` | `number` |  |  |
| `totalElements` | `number` |  |  |
| `totalPages` | `number` |  |  |
| `first` | `boolean` |  |  |
| `last` | `boolean` |  |  |

### PageResponsePromotionResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `content` | `PromotionResponse[]` |  |  |
| `page` | `number` |  |  |
| `size` | `number` |  |  |
| `totalElements` | `number` |  |  |
| `totalPages` | `number` |  |  |
| `first` | `boolean` |  |  |
| `last` | `boolean` |  |  |

### PromotionRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `name` | `string` | yes | example `Khmer New Year sale` |
| `discountType` | `"PERCENT" \| "FIXED"` | yes |  |
| `discountValue` | `number` | yes | example `20` |
| `currency` | `"USD" \| "KHR"` | no |  |
| `channel` | `"ONLINE" \| "POS"` | no |  |
| `productIds` | `string[]` | no |  |
| `variantIds` | `string[]` | no |  |
| `startsAt` | `string` | yes | date-time |
| `endsAt` | `string` | no | date-time |
| `maxUnits` | `number` | no |  |
| `active` | `boolean` | no |  |

### PromotionResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `name` | `string` |  |  |
| `discountType` | `"PERCENT" \| "FIXED"` |  |  |
| `discountValue` | `number` |  |  |
| `currency` | `"USD" \| "KHR"` |  |  |
| `channel` | `"ONLINE" \| "POS"` |  |  |
| `productIds` | `string[]` |  |  |
| `variantIds` | `string[]` |  |  |
| `startsAt` | `string` |  | date-time |
| `endsAt` | `string` |  | date-time |
| `maxUnits` | `number` |  |  |
| `soldUnits` | `number` |  |  |
| `active` | `boolean` |  |  |

## Error codes of this service

| Code | HTTP | Meaning |
| --- | --- | --- |
| `PROMOTION_NOT_FOUND` | 404 | Promotion not found |
| `INVALID_PROMOTION` | 422 | Invalid promotion |
| `COUPON_NOT_FOUND` | 404 | Coupon not found |
| `COUPON_CODE_EXISTS` | 409 | Coupon code is already used |
| `COUPON_INVALID` | 422 | This coupon cannot be used |

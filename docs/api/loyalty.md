# Points (loyalty-service)

All paths start with `/api/v1`. General rules: [README.md](README.md).

## Admin loyalty

### GET /admin/loyalty/accounts/{customerId}

Points of a customer. customerId is the Keycloak user id.

- Who: CASHIER, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Answer: [`AccountResponse`](#accountresponse)

### GET /admin/loyalty/accounts/{customerId}/entries

Points history of a customer.

- Who: CASHIER, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Query: `page` `number`, `size` `number`, `sort` `string[]`
- Answer: [`PageResponsePointsEntryResponse`](#pageresponsepointsentryresponse)

### POST /admin/loyalty/accounts/{customerId}/adjustments

Add or take points. Does not change the tier.

- Who: ADMIN, SUPER_ADMIN
- Body: [`AdjustPointsRequest`](#adjustpointsrequest)
- Answer: [`AccountResponse`](#accountresponse)

### PUT /admin/loyalty/tiers/{code}

Change a tier.

- Who: ADMIN, SUPER_ADMIN
- Body: [`UpdateTierRequest`](#updatetierrequest)
- Answer: [`TierResponse`](#tierresponse)

## Loyalty

### GET /loyalty/me

My points and tier.

- Who: signed in
- Answer: [`AccountResponse`](#accountresponse)

### GET /loyalty/me/entries

My points history.

- Who: signed in
- Query: `page` `number`, `size` `number`, `sort` `string[]`
- Answer: [`PageResponsePointsEntryResponse`](#pageresponsepointsentryresponse)

### GET /loyalty/me/redemptions

My vouchers from points.

- Who: signed in
- Answer: [`RedemptionResponse[]`](#redemptionresponse)

### POST /loyalty/me/redemptions

Turn points into a voucher. The code works as a coupon at checkout a moment later. Needs an Idempotency-Key header.

- Who: signed in
- Header: `Idempotency-Key` `string`
- Body: [`RedeemRequest`](#redeemrequest)
- Answer: [`RedemptionResponse`](#redemptionresponse)

### GET /loyalty/tiers

All tiers.

- Who: signed in
- Answer: [`TierResponse[]`](#tierresponse)

## Data types

### AccountResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `customerId` | `string` |  | uuid |
| `balance` | `number` |  |  |
| `lifetimePoints` | `number` |  |  |
| `tier` | `TierResponse` |  |  |
| `pointsToNextTier` | `number` |  |  |

### AdjustPointsRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `points` | `number` | yes | example `-50` |
| `note` | `string` | yes |  |

### PageResponsePointsEntryResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `content` | `PointsEntryResponse[]` |  |  |
| `page` | `number` |  |  |
| `size` | `number` |  |  |
| `totalElements` | `number` |  |  |
| `totalPages` | `number` |  |  |
| `first` | `boolean` |  |  |
| `last` | `boolean` |  |  |

### PointsEntryResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `type` | `"EARN" \| "REVERSE" \| "REDEEM" \| "ADJUST"` |  |  |
| `points` | `number` |  |  |
| `balanceAfter` | `number` |  |  |
| `orderId` | `string` |  | uuid |
| `note` | `string` |  |  |
| `createdAt` | `string` |  | date-time |

### RedeemRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `points` | `number` | yes | example `500` |

### RedemptionResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `voucherCode` | `string` |  |  |
| `points` | `number` |  |  |
| `value` | `number` |  |  |
| `currency` | `"USD" \| "KHR"` |  |  |
| `expiresAt` | `string` |  | date-time |
| `createdAt` | `string` |  | date-time |

### TierResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `code` | `string` |  |  |
| `name` | `string` |  |  |
| `minPoints` | `number` |  |  |
| `multiplier` | `number` |  |  |

### UpdateTierRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `name` | `string` | yes |  |
| `minPoints` | `number` | yes |  |
| `multiplier` | `number` | yes | example `1.25` |

## Error codes of this service

| Code | HTTP | Meaning |
| --- | --- | --- |
| `ACCOUNT_NOT_FOUND` | 404 | Loyalty account not found |
| `TIER_NOT_FOUND` | 404 | Tier not found |
| `NOT_ENOUGH_POINTS` | 422 | Not enough points |
| `INVALID_POINTS` | 422 | Points cannot be redeemed in this amount |

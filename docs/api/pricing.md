# Prices, price rules, exchange rate (pricing-service)

All paths start with `/api/v1`. General rules: [README.md](README.md).

## Admin exchange rate

### GET /admin/exchange-rates/USD-KHR

Current rate. 404 EXCHANGE_RATE_NOT_SET until one is set.

- Who: ADMIN, SUPER_ADMIN
- Answer: [`ExchangeRateResponse`](#exchangerateresponse)

### PUT /admin/exchange-rates/USD-KHR

Set the rate. Riel per dollar. Used by the next generation; existing prices keep their amount.

- Who: ADMIN, SUPER_ADMIN
- Body: [`ExchangeRateRequest`](#exchangeraterequest)
- Answer: [`ExchangeRateResponse`](#exchangerateresponse)

## Admin prices

### PUT /admin/prices/{variantId}

Set a manual price. No storeId/channel = DEFAULT list. The price is locked against generation. Below cost + minimum margin → 422 PRICE_BELOW_MINIMUM unless an ADMIN sends overrideReason. A future effectiveFrom schedules it. STORE_MANAGER: own stores only.

- Who: STORE_MANAGER, ADMIN, SUPER_ADMIN
- Body: [`SetPriceRequest`](#setpricerequest)
- Answer: [`VariantPriceResponse`](#variantpriceresponse)
- Used in: [services/products.service.ts](../../src/services/products.service.ts)

### GET /admin/prices/suggestions

Price suggestions waiting for approval. Newest first, with the price of now.

- Who: STORE_MANAGER, ADMIN, SUPER_ADMIN
- Query: `page` `number`, `size` `number`, `sort` `string[]`
- Answer: [`PageResponsePriceSuggestionResponse`](#pageresponsepricesuggestionresponse)
- Used in: [services/products.service.ts](../../src/services/products.service.ts)

### GET /admin/prices/{variantId}

Current prices of a variant in every list (DRAFT, SCHEDULED, ACTIVE).

- Who: STORE_MANAGER, ADMIN, SUPER_ADMIN
- Answer: [`VariantPriceResponse[]`](#variantpriceresponse)
- Used in: [services/products.service.ts](../../src/services/products.service.ts)

### GET /admin/prices/{variantId}/history

Price history. Without storeId: every list.

- Who: STORE_MANAGER, ADMIN, SUPER_ADMIN
- Query: `storeId` `string`, `page` `number`, `size` `number`, `sort` `string[]`
- Answer: [`PageResponsePriceHistoryResponse`](#pageresponsepricehistoryresponse)

### POST /admin/prices/{variantId}/unlock

Unlock a manual price so generation may change it again.

- Who: STORE_MANAGER, ADMIN, SUPER_ADMIN
- Query: `storeId` `string`, `channel` `"ONLINE" | "POS"`
- Answer: empty

### POST /admin/prices/{variantId}/suggestion/approve

Approve the DRAFT price suggestion. It becomes the ACTIVE price now.

- Who: STORE_MANAGER, ADMIN, SUPER_ADMIN
- Query: `storeId` `string`, `channel` `"ONLINE" | "POS"`
- Answer: [`VariantPriceResponse`](#variantpriceresponse)

### POST /admin/prices/bulk

Bulk % change for a category or brand. Changes every price in force in one list. All-or-nothing like the CSV import. Needs Idempotency-Key.

- Who: ADMIN, SUPER_ADMIN
- Query: `reason` `string`, `overrideReason` `string`
- Header: `Idempotency-Key` `string`
- Body: `{ file: string }` as multipart/form-data or [`PercentChangeRequest`](#percentchangerequest)
- Answer: [`BulkResultResponse`](#bulkresultresponse)

### POST /admin/prices/generate/preview

Preview generated prices. Exactly one of categoryId, brandId, productId, variantIds. Nothing is saved; locked prices, variants without cost or rule are listed in skipped.

- Who: ADMIN, SUPER_ADMIN
- Body: [`GeneratePreviewRequest`](#generatepreviewrequest)
- Answer: [`PreviewResponse`](#previewresponse)

### POST /admin/prices/generate/apply

Apply a preview. Prices go ACTIVE (or SCHEDULED). Needs Idempotency-Key.

- Who: ADMIN, SUPER_ADMIN
- Header: `Idempotency-Key` `string`
- Body: [`ApplyPreviewRequest`](#applypreviewrequest)
- Answer: [`ApplyResultResponse`](#applyresultresponse)

## Admin pricing rules

### GET /admin/pricing-rules

List rules. Sortable: name, scope, priority, createdAt, updatedAt.

- Who: ADMIN, SUPER_ADMIN
- Query: `scope` `"GLOBAL" | "CATEGORY" | "BRAND" | "PRODUCT" | "VARIANT"`, `page` `number`, `size` `number`, `sort` `string[]`
- Answer: [`PageResponsePricingRuleResponse`](#pageresponsepricingruleresponse)

### GET /admin/pricing-rules/{ruleId}

Get a rule.

- Who: ADMIN, SUPER_ADMIN
- Answer: [`PricingRuleResponse`](#pricingruleresponse)
- Used in: [services/products.service.ts](../../src/services/products.service.ts)

### POST /admin/pricing-rules

Create a rule. The most specific scope wins (VARIANT > PRODUCT > BRAND > CATEGORY > GLOBAL), then the highest priority. value: % for MARKUP/MARGIN, USD for FIXED.

- Who: ADMIN, SUPER_ADMIN
- Body: [`PricingRuleRequest`](#pricingrulerequest)
- Answer: [`PricingRuleResponse`](#pricingruleresponse)

### PUT /admin/pricing-rules/{ruleId}

Replace a rule.

- Who: ADMIN, SUPER_ADMIN
- Body: [`PricingRuleRequest`](#pricingrulerequest)
- Answer: [`PricingRuleResponse`](#pricingruleresponse)

### DELETE /admin/pricing-rules/{ruleId}

Delete a rule. Prices it generated stay.

- Who: ADMIN, SUPER_ADMIN
- Answer: empty

## Prices

### GET /prices/{variantId}

Effective price of a variant. First ACTIVE price in force from the store + channel list, then the channel list, then DEFAULT. storeId is only used together with channel. 404 when the variant has no price.

- Who: no login
- Query: `storeId` `string`, `channel` `"ONLINE" | "POS"`
- Answer: [`EffectivePriceResponse`](#effectivepriceresponse)
- Used in: [services/shop.service.ts](../../src/services/shop.service.ts)

### GET /prices/exchange-rate

Riel per dollar. To show totals in KHR. 404 EXCHANGE_RATE_NOT_SET until one is set.

- Who: no login
- Answer: [`RateResponse`](#rateresponse)
- Used in: [services/pos.service.ts](../../src/services/pos.service.ts), [services/shop.service.ts](../../src/services/shop.service.ts)

### POST /prices/resolve

Effective prices for up to 200 variants. For cart, order and POS.

- Who: signed in
- Body: [`ResolvePricesRequest`](#resolvepricesrequest)
- Answer: [`ResolvePricesResponse`](#resolvepricesresponse)
- Used in: [services/pos.service.ts](../../src/services/pos.service.ts), [services/products.service.ts](../../src/services/products.service.ts)

## Data types

### ApplyPreviewRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `previewId` | `string` | yes | uuid |

### ApplyResultResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `previewId` | `string` |  | uuid |
| `activated` | `number` |  |  |
| `scheduled` | `number` |  |  |
| `skipped` | `SkippedRow[]` |  |  |

### BulkResultResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `applied` | `number` |  |  |
| `rows` | `BulkRowResult[]` |  |  |

### BulkRowResult

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `row` | `number` |  |  |
| `sku` | `string` |  |  |
| `variantId` | `string` |  | uuid |
| `storeId` | `string` |  | uuid |
| `channel` | `"ONLINE" \| "POS"` |  |  |
| `oldPrice` | `number` |  |  |
| `newPrice` | `number` |  |  |
| `status` | `"OK" \| "ERROR"` |  |  |
| `errors` | `string[]` |  |  |

### EffectivePriceResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `variantId` | `string` |  | uuid |
| `currency` | `"USD" \| "KHR"` |  |  |
| `price` | `number` |  |  |
| `compareAtPrice` | `number` |  |  |
| `priceListId` | `string` |  | uuid |
| `priceListName` | `string` |  |  |
| `storeId` | `string` |  | uuid |
| `channel` | `"ONLINE" \| "POS"` |  |  |
| `source` | `"MANUAL" \| "GENERATED"` |  |  |
| `effectiveFrom` | `string` |  | date-time |
| `effectiveTo` | `string` |  | date-time |

### ExchangeRateRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `rate` | `number` | yes | example `4100` |

### ExchangeRateResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `baseCurrency` | `"USD" \| "KHR"` |  |  |
| `quoteCurrency` | `"USD" \| "KHR"` |  |  |
| `rate` | `number` |  |  |
| `setBy` | `string` |  |  |
| `setAt` | `string` |  | date-time |

### GeneratePreviewRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `categoryId` | `string` | no | uuid |
| `brandId` | `string` | no | uuid |
| `productId` | `string` | no | uuid |
| `variantIds` | `string[]` | no |  |
| `storeId` | `string` | no | uuid |
| `channel` | `"ONLINE" \| "POS"` | no |  |
| `effectiveFrom` | `string` | no | date-time |

### PageResponsePriceHistoryResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `content` | `PriceHistoryResponse[]` |  |  |
| `page` | `number` |  |  |
| `size` | `number` |  |  |
| `totalElements` | `number` |  |  |
| `totalPages` | `number` |  |  |
| `first` | `boolean` |  |  |
| `last` | `boolean` |  |  |

### PageResponsePriceSuggestionResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `content` | `PriceSuggestionResponse[]` |  |  |
| `page` | `number` |  |  |
| `size` | `number` |  |  |
| `totalElements` | `number` |  |  |
| `totalPages` | `number` |  |  |
| `first` | `boolean` |  |  |
| `last` | `boolean` |  |  |

### PageResponsePricingRuleResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `content` | `PricingRuleResponse[]` |  |  |
| `page` | `number` |  |  |
| `size` | `number` |  |  |
| `totalElements` | `number` |  |  |
| `totalPages` | `number` |  |  |
| `first` | `boolean` |  |  |
| `last` | `boolean` |  |  |

### PercentChangeRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `categoryId` | `string` | no | uuid |
| `brandId` | `string` | no | uuid |
| `percentChange` | `number` | yes | example `10` |
| `storeId` | `string` | no | uuid |
| `channel` | `"ONLINE" \| "POS"` | no |  |
| `reason` | `string` | no |  |
| `overrideReason` | `string` | no |  |

### PreviewResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `previewId` | `string` |  | uuid |
| `priceListId` | `string` |  | uuid |
| `currency` | `"USD" \| "KHR"` |  |  |
| `effectiveFrom` | `string` |  | date-time |
| `expiresAt` | `string` |  | date-time |
| `rows` | `PreviewRow[]` |  |  |
| `skipped` | `SkippedRow[]` |  |  |

### PreviewRow

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `variantId` | `string` |  | uuid |
| `sku` | `string` |  |  |
| `cost` | `number` |  |  |
| `currentPrice` | `number` |  |  |
| `proposedPrice` | `number` |  |  |
| `ruleId` | `string` |  | uuid |
| `marginPercent` | `number` |  |  |

### PriceHistoryResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `variantId` | `string` |  | uuid |
| `priceListId` | `string` |  | uuid |
| `variantPriceId` | `string` |  | uuid |
| `currency` | `"USD" \| "KHR"` |  |  |
| `oldPrice` | `number` |  |  |
| `newPrice` | `number` |  |  |
| `newStatus` | `"DRAFT" \| "SCHEDULED" \| "ACTIVE" \| "EXPIRED"` |  |  |
| `source` | `"MANUAL" \| "GENERATED"` |  |  |
| `reason` | `string` |  |  |
| `overrideFloor` | `boolean` |  |  |
| `changedBy` | `string` |  |  |
| `changedAt` | `string` |  | date-time |

### PriceSuggestionResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `variantId` | `string` |  | uuid |
| `sku` | `string` |  |  |
| `storeId` | `string` |  | uuid |
| `currency` | `"USD" \| "KHR"` |  |  |
| `currentPrice` | `number` |  |  |
| `suggestedPrice` | `number` |  |  |
| `cost` | `number` |  |  |
| `suggestedAt` | `string` |  | date-time |

### PricingRuleRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `name` | `string` | yes | example `T-shirts 60% markup` |
| `scope` | `"GLOBAL" \| "CATEGORY" \| "BRAND" \| "PRODUCT" \| "VARIANT"` | yes | example `CATEGORY` |
| `scopeRefId` | `string` | no | uuid |
| `method` | `"MARKUP" \| "MARGIN" \| "FIXED"` | yes | example `MARKUP` |
| `value` | `number` | yes | example `60` |
| `minMargin` | `number` | no | example `20` |
| `costBasis` | `"LAST" \| "WEIGHTED_AVERAGE"` | no | example `LAST` |
| `rounding` | `"USD_99" \| "USD_49" \| "USD_QUARTER" \| "KHR_100"` | yes | example `USD_99` |
| `priority` | `number` | no | example `0` |
| `autoApply` | `boolean` | no | example `false` |
| `active` | `boolean` | no | example `true` |

### PricingRuleResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `name` | `string` |  |  |
| `scope` | `"GLOBAL" \| "CATEGORY" \| "BRAND" \| "PRODUCT" \| "VARIANT"` |  |  |
| `scopeRefId` | `string` |  | uuid |
| `method` | `"MARKUP" \| "MARGIN" \| "FIXED"` |  |  |
| `value` | `number` |  |  |
| `minMargin` | `number` |  |  |
| `costBasis` | `"LAST" \| "WEIGHTED_AVERAGE"` |  |  |
| `rounding` | `"USD_99" \| "USD_49" \| "USD_QUARTER" \| "KHR_100"` |  |  |
| `priority` | `number` |  |  |
| `autoApply` | `boolean` |  |  |
| `active` | `boolean` |  |  |
| `createdAt` | `string` |  | date-time |
| `updatedAt` | `string` |  | date-time |

### RateResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `khrPerUsd` | `number` |  |  |
| `setAt` | `string` |  | date-time |

### ResolvePricesRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `storeId` | `string` | no | uuid |
| `channel` | `"ONLINE" \| "POS"` | no |  |
| `variantIds` | `string[]` | yes |  |

### ResolvePricesResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `prices` | `EffectivePriceResponse[]` |  |  |
| `missing` | `string[]` |  |  |

### SetPriceRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `storeId` | `string` | no | uuid |
| `channel` | `"ONLINE" \| "POS"` | no | example `POS` |
| `currency` | `"USD" \| "KHR"` | no | example `USD` |
| `price` | `number` | yes | example `12.99` |
| `compareAtPrice` | `number` | no | example `15.99` |
| `effectiveFrom` | `string` | no | date-time |
| `effectiveTo` | `string` | no | date-time |
| `reason` | `string` | no | example `Launch price` |
| `overrideReason` | `string` | no |  |

### SkippedRow

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `variantId` | `string` |  | uuid |
| `sku` | `string` |  |  |
| `reason` | `string` |  |  |

### VariantPriceResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `variantId` | `string` |  | uuid |
| `priceListId` | `string` |  | uuid |
| `currency` | `"USD" \| "KHR"` |  |  |
| `cost` | `number` |  |  |
| `sellingPrice` | `number` |  |  |
| `compareAtPrice` | `number` |  |  |
| `source` | `"MANUAL" \| "GENERATED"` |  |  |
| `locked` | `boolean` |  |  |
| `status` | `"DRAFT" \| "SCHEDULED" \| "ACTIVE" \| "EXPIRED"` |  |  |
| `effectiveFrom` | `string` |  | date-time |
| `effectiveTo` | `string` |  | date-time |
| `ruleId` | `string` |  | uuid |
| `createdAt` | `string` |  | date-time |
| `updatedAt` | `string` |  | date-time |

## Error codes of this service

| Code | HTTP | Meaning |
| --- | --- | --- |
| `PRICE_NOT_FOUND` | 404 | No price for this variant |
| `SUGGESTION_NOT_FOUND` | 404 | No price suggestion for this variant |
| `RULE_NOT_FOUND` | 404 | Pricing rule not found |
| `EXCHANGE_RATE_NOT_SET` | 404 | USD to KHR exchange rate is not set |
| `PREVIEW_NOT_FOUND` | 404 | Preview not found or expired |
| `PRICE_BELOW_MINIMUM` | 422 | Price is below cost plus the minimum margin |
| `OVERRIDE_NOT_ALLOWED` | 403 | Only an ADMIN may override the minimum margin |
| `CURRENCY_MISMATCH` | 422 | Currency does not match the price list |
| `INVALID_AMOUNT` | 422 | Amount has too many decimals for its currency |
| `INVALID_PRICE_PERIOD` | 422 | effectiveTo must be after effectiveFrom |
| `INVALID_COMPARE_AT_PRICE` | 422 | Compare-at price must be above the price |
| `INVALID_PRICE_LIST_SCOPE` | 422 | A store price list needs a channel |
| `STORE_REQUIRED` | 403 | Store-scoped staff must name a store |
| `INVALID_RULE` | 422 | Invalid pricing rule |
| `INVALID_SELECTION` | 422 | Choose exactly one of categoryId, brandId, productId or variantIds |
| `BULK_VALIDATION_FAILED` | 422 | Some rows are invalid; nothing was applied |
| `PREVIEW_IN_USE` | 409 | Preview is being applied |

# Product search (search-service)

All paths start with `/api/v1`. General rules: [README.md](README.md).

## Search

### GET /search/products

Search products. Finds names (also half-typed or misspelled), attributes, SKUs and barcodes.

- Who: no login
- Query: `q` `string`, `categoryId` `string[]`, `brandId` `string[]`, `minPrice` `number`, `maxPrice` `number`, `inStock` `boolean`, `storeId` `string`, `sort` `"RELEVANCE" | "NEWEST" | "PRICE_ASC" | "PRICE_DESC" | "RATING"`, `page` `number`, `size` `number`
- Answer: [`PageResponseProductHitResponse`](#pageresponseproducthitresponse)
- Used in: [services/shop.service.ts](../../src/services/shop.service.ts)

### GET /search/suggest

Autocomplete. Up to 8 product names.

- Who: no login
- Query: `q` (required) `string`
- Answer: [`SuggestionResponse[]`](#suggestionresponse)

## Data types

### PageResponseProductHitResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `content` | `ProductHitResponse[]` |  |  |
| `page` | `number` |  |  |
| `size` | `number` |  |  |
| `totalElements` | `number` |  |  |
| `totalPages` | `number` |  |  |
| `first` | `boolean` |  |  |
| `last` | `boolean` |  |  |

### ProductHitResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `name` | `string` |  |  |
| `slug` | `string` |  |  |
| `categoryId` | `string` |  | uuid |
| `brandId` | `string` |  | uuid |
| `minPrice` | `number` |  |  |
| `currency` | `string` |  |  |
| `inStock` | `boolean` |  |  |
| `rating` | `number` |  |  |
| `ratingCount` | `number` |  |  |

### SuggestionResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `name` | `string` |  |  |
| `slug` | `string` |  |  |

## Error codes of this service

| Code | HTTP | Meaning |
| --- | --- | --- |
| none | | |

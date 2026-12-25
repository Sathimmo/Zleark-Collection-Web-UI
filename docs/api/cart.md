# Cart and saved pieces (cart-service)

All paths start with `/api/v1`. General rules: [README.md](README.md).

## Cart

### GET /cart

My cart. With current names and prices. storeId shows that store's prices and stock.

- Who: signed in
- Query: `storeId` `string`
- Answer: [`CartResponse`](#cartresponse)
- Used in: [services/cart.service.ts](../../src/services/cart.service.ts)

### POST /cart/items

Add an item. Adds to the quantity when it is already in the cart.

- Who: signed in
- Body: [`AddItemRequest`](#additemrequest)
- Answer: [`CartResponse`](#cartresponse)
- Used in: [services/cart.service.ts](../../src/services/cart.service.ts)

### PUT /cart/items/{variantId}

Change the quantity.

- Who: signed in
- Body: [`SetQuantityRequest`](#setquantityrequest)
- Answer: [`CartResponse`](#cartresponse)
- Used in: [services/cart.service.ts](../../src/services/cart.service.ts)

### DELETE /cart/items/{variantId}

Remove an item.

- Who: signed in
- Answer: [`CartResponse`](#cartresponse)
- Used in: [services/cart.service.ts](../../src/services/cart.service.ts)

### DELETE /cart

Empty the cart.

- Who: signed in
- Answer: empty

## Wishlist

### GET /wishlist

My wishlist.

- Who: signed in
- Answer: [`WishlistItemResponse[]`](#wishlistitemresponse)
- Used in: [services/cart.service.ts](../../src/services/cart.service.ts)

### PUT /wishlist/items/{variantId}

Add an item.

- Who: signed in
- Answer: empty
- Used in: [services/cart.service.ts](../../src/services/cart.service.ts)

### DELETE /wishlist/items/{variantId}

Remove an item.

- Who: signed in
- Answer: empty
- Used in: [services/cart.service.ts](../../src/services/cart.service.ts)

## Data types

### AddItemRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `variantId` | `string` | yes | uuid |
| `quantity` | `number` | yes | example `1` |

### CartItemResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `variantId` | `string` |  | uuid |
| `productId` | `string` |  | uuid |
| `sku` | `string` |  |  |
| `productName` | `string` |  |  |
| `productSlug` | `string` |  |  |
| `imageId` | `string` |  | uuid |
| `attributes` | `map of string` |  |  |
| `quantity` | `number` |  |  |
| `currency` | `"USD" \| "KHR"` |  |  |
| `unitPrice` | `number` |  |  |
| `compareAtPrice` | `number` |  |  |
| `lineTotal` | `number` |  |  |
| `inStock` | `boolean` |  |  |
| `sellable` | `boolean` |  |  |

### CartResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `items` | `CartItemResponse[]` |  |  |
| `totalQuantity` | `number` |  |  |
| `currency` | `"USD" \| "KHR"` |  |  |
| `subtotal` | `number` |  |  |

### SetQuantityRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `quantity` | `number` | yes |  |

### WishlistItemResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `variantId` | `string` |  | uuid |
| `productId` | `string` |  | uuid |
| `productName` | `string` |  |  |
| `productSlug` | `string` |  |  |
| `imageId` | `string` |  | uuid |
| `currency` | `"USD" \| "KHR"` |  |  |
| `unitPrice` | `number` |  |  |
| `compareAtPrice` | `number` |  |  |
| `inStock` | `boolean` |  |  |
| `sellable` | `boolean` |  |  |

## Error codes of this service

| Code | HTTP | Meaning |
| --- | --- | --- |
| `CART_FULL` | 422 | The cart holds too many different items |
| `ITEM_NOT_FOUND` | 404 | The item is not in the cart |
| `VARIANT_NOT_FOUND` | 404 | The item is not for sale |

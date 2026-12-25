# Stock, moves and counts (inventory-service)

All paths start with `/api/v1`. General rules: [README.md](README.md).

## Admin inventory

### GET /admin/inventory

Stock. One row per product with shop, warehouse, held for orders and can sell. With storeId: the rows of that place, sortable by onHand, reserved, updatedAt.

- Who: CASHIER, STORE_MANAGER, INVENTORY_CLERK, ADMIN, SUPER_ADMIN
- Query: `storeId` `string`, `lowOnly` `boolean`, `page` `number`, `size` `number`, `sort` `string[]`
- Answer: [`PageResponseStockItemResponse`](#pageresponsestockitemresponse)
- Used in: [services/pos.service.ts](../../src/services/pos.service.ts), [services/products.service.ts](../../src/services/products.service.ts), [services/stock.service.ts](../../src/services/stock.service.ts)

### GET /admin/inventory/{storeId}/{variantId}

Stock of one variant in one store.

- Who: CASHIER, STORE_MANAGER, INVENTORY_CLERK, ADMIN, SUPER_ADMIN
- Answer: [`StockItemResponse`](#stockitemresponse)

### POST /admin/inventory/adjustments

Adjust stock by hand. For counts, damage and opening stock. Publishes StockAdjusted.

- Who: INVENTORY_CLERK, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Body: [`AdjustStockRequest`](#adjuststockrequest)
- Answer: [`StockItemResponse`](#stockitemresponse)

### POST /admin/inventory/counts

Save a stock count. The numbers counted in SHOP or WAREHOUSE. Every difference is saved as an adjustment with who and when; see the movements with this count's id.

- Who: INVENTORY_CLERK, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Body: [`CountStockRequest`](#countstockrequest)
- Answer: [`StockCountResponse`](#stockcountresponse)
- Used in: [services/stock.service.ts](../../src/services/stock.service.ts)

### POST /admin/inventory/opening-stock

Starting stock of new products. Called by product-service. Safe to repeat with the same reference.

- Who: INVENTORY_CLERK, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Body: [`OpeningStockRequest`](#openingstockrequest)
- Answer: empty

### PUT /admin/inventory/{storeId}/{variantId}/reorder-level

Set the reorder level.

- Who: INVENTORY_CLERK, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Body: [`ReorderLevelRequest`](#reorderlevelrequest)
- Answer: [`StockItemResponse`](#stockitemresponse)

### GET /admin/inventory/movements

Stock movements of the shop, or of storeId.

- Who: CASHIER, STORE_MANAGER, INVENTORY_CLERK, ADMIN, SUPER_ADMIN
- Query: `storeId` `string`, `variantId` `string`, `page` `number`, `size` `number`, `sort` `string[]`
- Answer: [`PageResponseStockMovementResponse`](#pageresponsestockmovementresponse)

## Admin stock transfers

### GET /admin/stock-transfers

List transfers. Store-scoped staff see transfers from or to their stores.

- Who: INVENTORY_CLERK, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Query: `status` `"REQUESTED" | "SHIPPED" | "RECEIVED" | "CANCELLED"`, `page` `number`, `size` `number`, `sort` `string[]`
- Answer: [`PageResponseTransferResponse`](#pageresponsetransferresponse)

### GET /admin/stock-transfers/{transferId}

Get a transfer.

- Who: INVENTORY_CLERK, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Answer: [`TransferResponse`](#transferresponse)

### POST /admin/stock-transfers/move

Move stock now. Between SHOP and WAREHOUSE, all products or none. INSUFFICIENT_STOCK when a product is short; pieces held for orders stay. Needs an Idempotency-Key header.

- Who: INVENTORY_CLERK, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Header: `Idempotency-Key` `string`
- Body: [`MoveStockRequest`](#movestockrequest)
- Answer: [`TransferResponse`](#transferresponse)
- Used in: [services/stock.service.ts](../../src/services/stock.service.ts)

### POST /admin/stock-transfers

Request a transfer. Stock moves only when it is shipped and received.

- Who: INVENTORY_CLERK, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Body: [`CreateTransferRequest`](#createtransferrequest)
- Answer: [`TransferResponse`](#transferresponse)

### POST /admin/stock-transfers/{transferId}/ship

Ship. Takes the stock from the sending store.

- Who: INVENTORY_CLERK, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Answer: [`TransferResponse`](#transferresponse)

### POST /admin/stock-transfers/{transferId}/receive

Receive. Adds the stock to the receiving store.

- Who: INVENTORY_CLERK, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Answer: [`TransferResponse`](#transferresponse)

### POST /admin/stock-transfers/{transferId}/cancel

Cancel. Only before it is shipped.

- Who: INVENTORY_CLERK, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Answer: [`TransferResponse`](#transferresponse)

## Inventory

### GET /inventory/availability

Availability of up to 200 variants. What can be sold: the shop's stock without what is held for orders.

- Who: signed in
- Query: `variantIds` (required) `string[]`, `storeId` `string`
- Answer: [`AvailabilityResponse[]`](#availabilityresponse)
- Used in: [services/shop.service.ts](../../src/services/shop.service.ts)

## Data types

### AdjustStockRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `storeId` | `string` | no | uuid |
| `variantId` | `string` | yes | uuid |
| `quantityDelta` | `number` | yes | example `-2` |
| `reason` | `string` | yes | example `Damaged in storage` |

### AvailabilityResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `variantId` | `string` |  | uuid |
| `storeId` | `string` |  | uuid |
| `available` | `number` |  |  |
| `inStock` | `boolean` |  |  |

### CountStockRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `place` | `"SHOP" \| "WAREHOUSE"` | yes |  |
| `lines` | `CountStockRequest.Line[]` | yes |  |
| `note` | `string` | no |  |

### CountStockRequest.Line

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `variantId` | `string` | yes | uuid |
| `counted` | `number` | yes | Pieces on the shelf, including those held for orders |

### CreateTransferRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `fromStoreId` | `string` | yes | uuid |
| `toStoreId` | `string` | yes | uuid |
| `lines` | `TransferLineRequest[]` | yes |  |
| `note` | `string` | no |  |

### MoveStockRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `from` | `"SHOP" \| "WAREHOUSE"` | yes |  |
| `to` | `"SHOP" \| "WAREHOUSE"` | yes |  |
| `lines` | `TransferLineRequest[]` | yes |  |
| `note` | `string` | no |  |

### OpeningStockRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `reference` | `string` | yes | uuid |
| `place` | `"SHOP" \| "WAREHOUSE"` | yes |  |
| `lines` | `OpeningStockRequest.Line[]` | yes |  |

### OpeningStockRequest.Line

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `variantId` | `string` | yes | uuid |
| `quantity` | `number` | yes |  |

### PageResponseStockItemResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `content` | `StockItemResponse[]` |  |  |
| `page` | `number` |  |  |
| `size` | `number` |  |  |
| `totalElements` | `number` |  |  |
| `totalPages` | `number` |  |  |
| `first` | `boolean` |  |  |
| `last` | `boolean` |  |  |

### PageResponseStockMovementResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `content` | `StockMovementResponse[]` |  |  |
| `page` | `number` |  |  |
| `size` | `number` |  |  |
| `totalElements` | `number` |  |  |
| `totalPages` | `number` |  |  |
| `first` | `boolean` |  |  |
| `last` | `boolean` |  |  |

### PageResponseTransferResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `content` | `TransferResponse[]` |  |  |
| `page` | `number` |  |  |
| `size` | `number` |  |  |
| `totalElements` | `number` |  |  |
| `totalPages` | `number` |  |  |
| `first` | `boolean` |  |  |
| `last` | `boolean` |  |  |

### ReorderLevelRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `reorderLevel` | `number` | yes |  |

### StockCountResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `storeId` | `string` |  | uuid |
| `countedBy` | `string` |  |  |
| `countedAt` | `string` |  | date-time |
| `lines` | `StockCountResponse.Line[]` |  |  |

### StockCountResponse.Line

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `variantId` | `string` | yes | uuid |
| `before` | `number` | yes |  |
| `counted` | `number` | yes |  |
| `difference` | `number` | yes |  |

### StockItemResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `storeId` | `string` |  | uuid |
| `variantId` | `string` |  | uuid |
| `onHand` | `number` |  |  |
| `reserved` | `number` |  |  |
| `available` | `number` |  |  |
| `reorderLevel` | `number` |  |  |
| `updatedAt` | `string` |  | date-time |
| `shop` | `number` |  |  |
| `warehouse` | `number` |  |  |
| `heldForOrders` | `number` |  |  |
| `canSell` | `number` |  |  |

### StockMovementResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `storeId` | `string` |  | uuid |
| `variantId` | `string` |  | uuid |
| `type` | `"ADJUSTMENT" \| "RECEIPT" \| "SALE" \| "SALE_REVERSAL" \| "TRANSFER_OUT" \| "TRANSFER_IN"` |  |  |
| `quantityDelta` | `number` |  |  |
| `onHandAfter` | `number` |  |  |
| `reason` | `string` |  |  |
| `referenceId` | `string` |  |  |
| `createdBy` | `string` |  |  |
| `createdAt` | `string` |  | date-time |

### TransferLineRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `variantId` | `string` | yes | uuid |
| `quantity` | `number` | yes |  |

### TransferLineResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `variantId` | `string` |  | uuid |
| `quantity` | `number` |  |  |

### TransferResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `fromStoreId` | `string` |  | uuid |
| `toStoreId` | `string` |  | uuid |
| `status` | `"REQUESTED" \| "SHIPPED" \| "RECEIVED" \| "CANCELLED"` |  |  |
| `note` | `string` |  |  |
| `lines` | `TransferLineResponse[]` |  |  |
| `shippedAt` | `string` |  | date-time |
| `receivedAt` | `string` |  | date-time |
| `createdBy` | `string` |  |  |
| `createdAt` | `string` |  | date-time |

## Error codes of this service

| Code | HTTP | Meaning |
| --- | --- | --- |
| `STOCK_NOT_FOUND` | 404 | No stock record for this variant in this store |
| `INSUFFICIENT_STOCK` | 422 | Not enough stock |
| `COUNT_BELOW_HELD` | 422 | Fewer pieces counted than are held for orders |
| `STORE_NOT_AVAILABLE` | 422 | Store is unknown or closed |
| `TRANSFER_NOT_FOUND` | 404 | Stock transfer not found |
| `INVALID_TRANSFER` | 422 | Invalid stock transfer |
| `INVALID_TRANSFER_STATUS` | 409 | Transfer is not in the right status |

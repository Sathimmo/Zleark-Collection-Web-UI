# Suppliers, orders to them, deliveries (supplier-service)

All paths start with `/api/v1`. General rules: [README.md](README.md).

## Admin goods receipts

### GET /admin/goods-receipts

List goods receipts.

- Who: INVENTORY_CLERK, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Query: `purchaseOrderId` `string`, `page` `number`, `size` `number`, `sort` `string[]`
- Answer: [`PageResponseGoodsReceiptResponse`](#pageresponsegoodsreceiptresponse)
- Used in: [services/products.service.ts](../../src/services/products.service.ts)

### POST /admin/goods-receipts/direct

Receive goods without an order. Supplier name, place and lines in one request. The stock follows a moment later. Needs an Idempotency-Key header.

- Who: INVENTORY_CLERK, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Header: `Idempotency-Key` `string`
- Body: [`DirectReceiptRequest`](#directreceiptrequest)
- Answer: [`GoodsReceiptResponse`](#goodsreceiptresponse)
- Used in: [services/products.service.ts](../../src/services/products.service.ts), [services/stock.service.ts](../../src/services/stock.service.ts)

### POST /admin/goods-receipts

Receive goods of a purchase order. Needs an Idempotency-Key header. Publishes GoodsReceived.

- Who: INVENTORY_CLERK, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Header: `Idempotency-Key` `string`
- Body: [`GoodsReceiptRequest`](#goodsreceiptrequest)
- Answer: [`GoodsReceiptResponse`](#goodsreceiptresponse)

## Admin purchase orders

### GET /admin/purchase-orders

Search purchase orders. Sortable: createdAt, poNumber, status.

- Who: INVENTORY_CLERK, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Query: `storeId` `string`, `supplierId` `string`, `status` `"DRAFT" | "APPROVED" | "PARTIALLY_RECEIVED" | "RECEIVED" | "CANCELLED"`, `page` `number`, `size` `number`, `sort` `string[]`
- Answer: [`PageResponsePurchaseOrderResponse`](#pageresponsepurchaseorderresponse)

### GET /admin/purchase-orders/suggestions

Variants that are running low in a store. From StockLow; gone once ordered.

- Who: INVENTORY_CLERK, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Query: `storeId` `string`
- Answer: [`ReorderSuggestionResponse[]`](#reordersuggestionresponse)

### GET /admin/purchase-orders/{purchaseOrderId}

Get a purchase order.

- Who: INVENTORY_CLERK, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Answer: [`PurchaseOrderResponse`](#purchaseorderresponse)

### POST /admin/purchase-orders

Draft a purchase order.

- Who: INVENTORY_CLERK, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Body: [`PurchaseOrderRequest`](#purchaseorderrequest)
- Answer: [`PurchaseOrderResponse`](#purchaseorderresponse)

### PUT /admin/purchase-orders/{purchaseOrderId}

Change a draft.

- Who: INVENTORY_CLERK, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Body: [`PurchaseOrderRequest`](#purchaseorderrequest)
- Answer: [`PurchaseOrderResponse`](#purchaseorderresponse)

### POST /admin/purchase-orders/{purchaseOrderId}/approve

Approve. Publishes PurchaseOrderApproved.

- Who: STORE_MANAGER, ADMIN, SUPER_ADMIN
- Answer: [`PurchaseOrderResponse`](#purchaseorderresponse)

### POST /admin/purchase-orders/{purchaseOrderId}/cancel

Cancel. Only before goods arrived.

- Who: STORE_MANAGER, ADMIN, SUPER_ADMIN
- Answer: [`PurchaseOrderResponse`](#purchaseorderresponse)

## Admin suppliers

### GET /admin/suppliers

Search suppliers. q matches name and code. Sortable: name, code, createdAt.

- Who: INVENTORY_CLERK, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Query: `q` `string`, `active` `boolean`, `page` `number`, `size` `number`, `sort` `string[]`
- Answer: [`PageResponseSupplierResponse`](#pageresponsesupplierresponse)

### GET /admin/suppliers/{supplierId}

Get a supplier.

- Who: INVENTORY_CLERK, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Answer: [`SupplierResponse`](#supplierresponse)

### POST /admin/suppliers

Add a supplier.

- Who: ADMIN, SUPER_ADMIN
- Body: [`CreateSupplierRequest`](#createsupplierrequest)
- Answer: [`SupplierResponse`](#supplierresponse)

### PUT /admin/suppliers/{supplierId}

Update a supplier. active=false stops new purchase orders.

- Who: ADMIN, SUPER_ADMIN
- Body: [`SupplierDetails`](#supplierdetails)
- Answer: [`SupplierResponse`](#supplierresponse)

## Data types

### CreateSupplierRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `code` | `string` | yes | example `TEX-01` |
| `details` | `SupplierDetails` | yes |  |

### DirectReceiptRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `supplierName` | `string` | yes | example `Mekong Textile` |
| `place` | `"SHOP" \| "WAREHOUSE"` | yes |  |
| `lines` | `ReceiptLineRequest[]` | yes |  |
| `currency` | `"USD" \| "KHR"` | no |  |
| `deliveryNote` | `string` | no |  |

### GoodsReceiptLineResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `variantId` | `string` |  | uuid |
| `quantity` | `number` |  |  |
| `unitCost` | `number` |  |  |

### GoodsReceiptRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `purchaseOrderId` | `string` | yes | uuid |
| `lines` | `ReceiptLineRequest[]` | yes |  |
| `deliveryNote` | `string` | no |  |

### GoodsReceiptResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `purchaseOrderId` | `string` |  | uuid |
| `supplierId` | `string` |  | uuid |
| `supplierName` | `string` |  |  |
| `storeId` | `string` |  | uuid |
| `deliveryNote` | `string` |  |  |
| `lines` | `GoodsReceiptLineResponse[]` |  |  |
| `currency` | `"USD" \| "KHR"` |  |  |
| `receivedAt` | `string` |  | date-time |
| `createdBy` | `string` |  |  |

### PageResponseGoodsReceiptResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `content` | `GoodsReceiptResponse[]` |  |  |
| `page` | `number` |  |  |
| `size` | `number` |  |  |
| `totalElements` | `number` |  |  |
| `totalPages` | `number` |  |  |
| `first` | `boolean` |  |  |
| `last` | `boolean` |  |  |

### PageResponsePurchaseOrderResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `content` | `PurchaseOrderResponse[]` |  |  |
| `page` | `number` |  |  |
| `size` | `number` |  |  |
| `totalElements` | `number` |  |  |
| `totalPages` | `number` |  |  |
| `first` | `boolean` |  |  |
| `last` | `boolean` |  |  |

### PageResponseSupplierResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `content` | `SupplierResponse[]` |  |  |
| `page` | `number` |  |  |
| `size` | `number` |  |  |
| `totalElements` | `number` |  |  |
| `totalPages` | `number` |  |  |
| `first` | `boolean` |  |  |
| `last` | `boolean` |  |  |

### PurchaseOrderLineRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `variantId` | `string` | yes | uuid |
| `quantity` | `number` | yes |  |
| `unitCost` | `number` | yes | example `4.2` |

### PurchaseOrderLineResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `variantId` | `string` |  | uuid |
| `quantity` | `number` |  |  |
| `unitCost` | `number` |  |  |
| `receivedQuantity` | `number` |  |  |

### PurchaseOrderRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `supplierId` | `string` | yes | uuid |
| `storeId` | `string` | no | uuid |
| `currency` | `"USD" \| "KHR"` | yes |  |
| `lines` | `PurchaseOrderLineRequest[]` | yes |  |
| `note` | `string` | no |  |

### PurchaseOrderResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `poNumber` | `string` |  |  |
| `supplierId` | `string` |  | uuid |
| `storeId` | `string` |  | uuid |
| `status` | `"DRAFT" \| "APPROVED" \| "PARTIALLY_RECEIVED" \| "RECEIVED" \| "CANCELLED"` |  |  |
| `currency` | `"USD" \| "KHR"` |  |  |
| `lines` | `PurchaseOrderLineResponse[]` |  |  |
| `total` | `number` |  |  |
| `note` | `string` |  |  |
| `approvedAt` | `string` |  | date-time |
| `approvedBy` | `string` |  |  |
| `createdBy` | `string` |  |  |
| `createdAt` | `string` |  | date-time |

### ReceiptLineRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `variantId` | `string` | yes | uuid |
| `quantity` | `number` | yes |  |
| `unitCost` | `number` | no |  |

### ReorderSuggestionResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `storeId` | `string` |  | uuid |
| `variantId` | `string` |  | uuid |
| `quantityOnHand` | `number` |  |  |
| `reorderLevel` | `number` |  |  |
| `updatedAt` | `string` |  | date-time |

### SupplierDetails

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `name` | `string` | yes | example `Mekong Textiles` |
| `contactName` | `string` |  |  |
| `phone` | `string` |  |  |
| `email` | `string` |  | email |
| `address` | `string` |  |  |
| `active` | `boolean` |  |  |

### SupplierResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `code` | `string` |  |  |
| `name` | `string` |  |  |
| `contactName` | `string` |  |  |
| `phone` | `string` |  |  |
| `email` | `string` |  |  |
| `address` | `string` |  |  |
| `active` | `boolean` |  |  |
| `createdAt` | `string` |  | date-time |
| `updatedAt` | `string` |  | date-time |

## Error codes of this service

| Code | HTTP | Meaning |
| --- | --- | --- |
| `SUPPLIER_NOT_FOUND` | 404 | Supplier not found |
| `SUPPLIER_CODE_EXISTS` | 409 | Supplier code is already used |
| `SUPPLIER_INACTIVE` | 422 | Supplier is not active |
| `PURCHASE_ORDER_NOT_FOUND` | 404 | Purchase order not found |
| `INVALID_PURCHASE_ORDER` | 422 | Invalid purchase order |
| `INVALID_PURCHASE_ORDER_STATUS` | 409 | The purchase order is not in the right status |
| `OVER_RECEIPT` | 422 | More received than ordered |
| `RECEIPT_NOT_FOUND` | 404 | Goods receipt not found |

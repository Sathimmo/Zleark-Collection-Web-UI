# Products, sizes, categories, brands (product-service)

All paths start with `/api/v1`. General rules: [README.md](README.md).

## Admin attributes

### GET /admin/attributes

All attributes with their values.

- Who: CASHIER, STORE_MANAGER, INVENTORY_CLERK, ADMIN, SUPER_ADMIN
- Answer: [`AttributeResponse[]`](#attributeresponse)

### GET /admin/attributes/{attributeId}

Get an attribute.

- Who: CASHIER, STORE_MANAGER, INVENTORY_CLERK, ADMIN, SUPER_ADMIN
- Answer: [`AttributeResponse`](#attributeresponse)

### POST /admin/attributes

Create an attribute with values. The code cannot be changed later.

- Who: ADMIN, SUPER_ADMIN
- Body: [`AttributeRequest`](#attributerequest)
- Answer: [`AttributeResponse`](#attributeresponse)

### PUT /admin/attributes/{attributeId}

Rename an attribute.

- Who: ADMIN, SUPER_ADMIN
- Body: [`UpdateAttributeRequest`](#updateattributerequest)
- Answer: [`AttributeResponse`](#attributeresponse)

### DELETE /admin/attributes/{attributeId}

Delete an unused attribute. 409 when a variant uses it.

- Who: ADMIN, SUPER_ADMIN
- Answer: empty

### POST /admin/attributes/{attributeId}/values

Add a value.

- Who: ADMIN, SUPER_ADMIN
- Body: [`AttributeValueRequest`](#attributevaluerequest)
- Answer: [`AttributeResponse`](#attributeresponse)

### DELETE /admin/attributes/{attributeId}/values/{valueId}

Delete an unused value. 409 when a variant uses it.

- Who: ADMIN, SUPER_ADMIN
- Answer: empty

## Admin brands

### GET /admin/brands

All brands, inactive included. Sortable: name, slug, createdAt, updatedAt.

- Who: CASHIER, STORE_MANAGER, INVENTORY_CLERK, ADMIN, SUPER_ADMIN
- Query: `page` `number`, `size` `number`, `sort` `string[]`
- Answer: [`PageResponseBrandResponse`](#pageresponsebrandresponse)

### GET /admin/brands/{brandId}

Get a brand.

- Who: CASHIER, STORE_MANAGER, INVENTORY_CLERK, ADMIN, SUPER_ADMIN
- Answer: [`BrandResponse`](#brandresponse)

### POST /admin/brands

Create a brand. The slug is generated from the name when left out.

- Who: ADMIN, SUPER_ADMIN
- Body: [`BrandRequest`](#brandrequest)
- Answer: [`BrandResponse`](#brandresponse)

### PUT /admin/brands/{brandId}

Replace a brand.

- Who: ADMIN, SUPER_ADMIN
- Body: [`BrandRequest`](#brandrequest)
- Answer: [`BrandResponse`](#brandresponse)

### DELETE /admin/brands/{brandId}

Delete a brand without products. 409 when products use it; deactivate it instead.

- Who: ADMIN, SUPER_ADMIN
- Answer: empty

## Admin categories

### GET /admin/categories

All categories (flat, inactive included).

- Who: CASHIER, STORE_MANAGER, INVENTORY_CLERK, ADMIN, SUPER_ADMIN
- Answer: [`CategoryResponse[]`](#categoryresponse)

### GET /admin/categories/{categoryId}

Get a category.

- Who: CASHIER, STORE_MANAGER, INVENTORY_CLERK, ADMIN, SUPER_ADMIN
- Answer: [`CategoryResponse`](#categoryresponse)

### POST /admin/categories

Create a category. The slug is generated from the name when left out.

- Who: ADMIN, SUPER_ADMIN
- Body: [`CategoryRequest`](#categoryrequest)
- Answer: [`CategoryResponse`](#categoryresponse)

### PUT /admin/categories/{categoryId}

Replace a category. Moving it under its own subtree is rejected.

- Who: ADMIN, SUPER_ADMIN
- Body: [`CategoryRequest`](#categoryrequest)
- Answer: [`CategoryResponse`](#categoryresponse)

### DELETE /admin/categories/{categoryId}

Delete an empty category. 409 when it has subcategories or products.

- Who: ADMIN, SUPER_ADMIN
- Answer: empty

## Admin products

### GET /admin/products

Search products. Sortable: name, slug, status, createdAt, updatedAt.

- Who: CASHIER, STORE_MANAGER, INVENTORY_CLERK, ADMIN, SUPER_ADMIN
- Query: `q` `string`, `categoryId` `string`, `brandId` `string`, `status` `"DRAFT" | "ACTIVE" | "ARCHIVED"`, `page` `number`, `size` `number`, `sort` `string[]`
- Answer: [`PageResponseProductSummaryResponse`](#pageresponseproductsummaryresponse)
- Used in: [services/products.service.ts](../../src/services/products.service.ts)

### GET /admin/products/{productId}

Get a product with all its variants.

- Who: CASHIER, STORE_MANAGER, INVENTORY_CLERK, ADMIN, SUPER_ADMIN
- Answer: [`ProductResponse`](#productresponse)

### POST /admin/products

Create a product, optionally with variants. The slug is generated from the name. Emits ProductCreated, then VariantCreated per variant.

- Who: ADMIN, SUPER_ADMIN
- Body: [`CreateProductRequest`](#createproductrequest)
- Answer: [`ProductResponse`](#productresponse)

### PUT /admin/products/{productId}

Replace a product's catalog data. Emits ProductUpdated.

- Who: ADMIN, SUPER_ADMIN
- Body: [`UpdateProductRequest`](#updateproductrequest)
- Answer: [`ProductResponse`](#productresponse)

### PATCH /admin/products/{productId}/status

Change status. DRAFT ↔ ACTIVE, any → ARCHIVED, ARCHIVED → DRAFT. ACTIVE needs an active variant. Emits ProductArchived or ProductUpdated.

- Who: ADMIN, SUPER_ADMIN
- Body: [`UpdateProductStatusRequest`](#updateproductstatusrequest)
- Answer: [`ProductResponse`](#productresponse)

### DELETE /admin/products/{productId}

Archive a product. Products are never hard-deleted (orders refer to them). Same as status ARCHIVED; emits ProductArchived.

- Who: ADMIN, SUPER_ADMIN
- Answer: empty

## Add product

### POST /admin/products/full

Add a product with price and stock. Needs Idempotency-Key. The product stays DRAFT until price and stock are saved. If a step fails, send the same request with the same key again: nothing is made twice.

- Who: ADMIN, SUPER_ADMIN
- Header: `Idempotency-Key` `string`
- Body: [`AddProductRequest`](#addproductrequest)
- Answer: [`AddedProductResponse`](#addedproductresponse)
- Used in: [services/products.service.ts](../../src/services/products.service.ts)

### GET /admin/products/variants/{variantId}/qr

Price QR of a size. A PNG that contains only the SKU; the till reads the live price after scanning.

- Who: CASHIER, STORE_MANAGER, INVENTORY_CLERK, ADMIN, SUPER_ADMIN
- Query: `size` `number`
- Answer: `string` as image/png

## Admin variants

### GET /admin/products/{productId}/variants

List all variants of a product, inactive included.

- Who: CASHIER, STORE_MANAGER, INVENTORY_CLERK, ADMIN, SUPER_ADMIN
- Answer: [`VariantResponse[]`](#variantresponse)
- Used in: [services/products.service.ts](../../src/services/products.service.ts)

### GET /admin/products/{productId}/variants/{variantId}

Get a variant.

- Who: CASHIER, STORE_MANAGER, INVENTORY_CLERK, ADMIN, SUPER_ADMIN
- Answer: [`VariantResponse`](#variantresponse)

### POST /admin/products/{productId}/variants

Add a variant. Emits VariantCreated; pricing-service then creates its draft price.

- Who: ADMIN, SUPER_ADMIN
- Body: [`VariantRequest`](#variantrequest)
- Answer: [`VariantResponse`](#variantresponse)

### PUT /admin/products/{productId}/variants/{variantId}

Replace a variant's SKU, barcode, attributes and weight.

- Who: ADMIN, SUPER_ADMIN
- Body: [`VariantRequest`](#variantrequest)
- Answer: [`VariantResponse`](#variantresponse)

### DELETE /admin/products/{productId}/variants/{variantId}

Deactivate a variant. Variants are kept for stock and order history. The last active variant of an ACTIVE product cannot be deactivated.

- Who: ADMIN, SUPER_ADMIN
- Answer: empty

## Brands

### GET /brands

Active brands. Sortable: name, slug, createdAt, updatedAt.

- Who: no login
- Query: `page` `number`, `size` `number`, `sort` `string[]`
- Answer: [`PageResponseBrandResponse`](#pageresponsebrandresponse)

### GET /brands/{slug}

Active brand by slug.

- Who: no login
- Answer: [`BrandResponse`](#brandresponse)

## Categories

### GET /categories

Active categories as a tree. Roots first, each with its children, in sortOrder.

- Who: no login
- Answer: [`CategoryTreeResponse[]`](#categorytreeresponse)
- Used in: [services/pos.service.ts](../../src/services/pos.service.ts), [services/products.service.ts](../../src/services/products.service.ts), [services/shop.service.ts](../../src/services/shop.service.ts)

## Products

### GET /products

Browse products. q matches the name. categoryId includes subcategories unless includeSubcategories=false. Sortable: name, createdAt, updatedAt.

- Who: no login
- Query: `q` `string`, `categoryId` `string`, `includeSubcategories` `boolean`, `brandId` `string`, `page` `number`, `size` `number`, `sort` `string[]`
- Answer: [`PageResponseProductSummaryResponse`](#pageresponseproductsummaryresponse)
- Used in: [services/pos.service.ts](../../src/services/pos.service.ts), [services/shop.service.ts](../../src/services/shop.service.ts)

### GET /products/{slug}

Product detail by slug. With its active variants.

- Who: no login
- Answer: [`ProductResponse`](#productresponse)
- Used in: [services/shop.service.ts](../../src/services/shop.service.ts)

### GET /products/barcode/{code}

Find a variant by barcode. Used by the POS scanner.

- Who: no login
- Answer: [`BarcodeLookupResponse`](#barcodelookupresponse)

### GET /products/scan/{code}

Find a variant by barcode or SKU. The price QR holds the SKU. A barcode wins over a SKU.

- Who: no login
- Answer: [`BarcodeLookupResponse`](#barcodelookupresponse)
- Used in: [services/catalog.service.ts](../../src/services/catalog.service.ts)

### GET /products/variants/search

Search sellable variants. By product name, SKU or exact barcode; one row per size. For the Sell page.

- Who: no login
- Query: `q` (required) `string`, `page` `number`, `size` `number`, `sort` `string[]`
- Answer: [`PageResponseBarcodeLookupResponse`](#pageresponsebarcodelookupresponse)
- Used in: [services/catalog.service.ts](../../src/services/catalog.service.ts)

### POST /products/variants/resolve

Look up to 200 variants by id. For cart and order. Unknown, inactive or archived variants are left out.

- Who: signed in
- Body: [`ResolveVariantsRequest`](#resolvevariantsrequest)
- Answer: [`BarcodeLookupResponse[]`](#barcodelookupresponse)
- Used in: [services/catalog.service.ts](../../src/services/catalog.service.ts)

## Data types

### AddProductRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `name` | `string` | yes | example `Denim Jacket` |
| `description` | `string` | no |  |
| `categoryId` | `string` | yes | uuid |
| `brandId` | `string` | no | uuid |
| `imageIds` | `string[]` | no |  |
| `price` | `number` | yes | example `89` |
| `place` | `"SHOP" \| "WAREHOUSE"` | no |  |
| `sizes` | `SizeLine[]` | yes |  |

### AddedProductResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `product` | `ProductResponse` |  |  |
| `priceQrs` | `PriceQr[]` |  |  |

### AttributeRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `code` | `string` | yes | example `size` |
| `name` | `string` | yes | example `Size` |
| `values` | `string[]` | no | "S", "M", "L" ], example `[` |

### AttributeResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `code` | `string` |  |  |
| `name` | `string` |  |  |
| `values` | `AttributeValueResponse[]` |  |  |

### AttributeValueRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `value` | `string` | yes | example `XL` |
| `sortOrder` | `number` | no | example `40` |

### AttributeValueResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `value` | `string` |  |  |
| `sortOrder` | `number` |  |  |

### BarcodeLookupResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `variantId` | `string` |  | uuid |
| `sku` | `string` |  |  |
| `barcode` | `string` |  |  |
| `attributes` | `map of string` |  |  |
| `weightGrams` | `number` |  |  |
| `productId` | `string` |  | uuid |
| `productName` | `string` |  |  |
| `productSlug` | `string` |  |  |
| `mainImageId` | `string` |  | uuid |

### BrandRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `name` | `string` | yes | example `Zleark Basics` |
| `slug` | `string` | no | example `zleark-basics` |
| `description` | `string` | no | example `Everyday cotton wear` |
| `logoImageId` | `string` | no | uuid |
| `active` | `boolean` | no | example `true` |

### BrandResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `name` | `string` |  |  |
| `slug` | `string` |  |  |
| `description` | `string` |  |  |
| `logoImageId` | `string` |  | uuid |
| `active` | `boolean` |  |  |
| `createdAt` | `string` |  | date-time |
| `updatedAt` | `string` |  | date-time |

### CatalogRef

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `name` | `string` |  |  |
| `slug` | `string` |  |  |

### CategoryRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `name` | `string` | yes | example `T-Shirts` |
| `slug` | `string` | no | example `t-shirts` |
| `parentId` | `string` | no | uuid |
| `description` | `string` | no | example `Short and long sleeve tees` |
| `sortOrder` | `number` | no | example `10` |
| `active` | `boolean` | no | example `true` |

### CategoryResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `parentId` | `string` |  | uuid |
| `name` | `string` |  |  |
| `slug` | `string` |  |  |
| `description` | `string` |  |  |
| `sortOrder` | `number` |  |  |
| `active` | `boolean` |  |  |
| `createdAt` | `string` |  | date-time |
| `updatedAt` | `string` |  | date-time |

### CategoryTreeResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `name` | `string` |  |  |
| `slug` | `string` |  |  |
| `description` | `string` |  |  |
| `sortOrder` | `number` |  |  |
| `children` | `CategoryTreeResponse[]` |  |  |

### CreateProductRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `name` | `string` | yes | example `Basic Cotton Tee` |
| `description` | `string` | no | example `Soft 100% cotton crew-neck tee.` |
| `categoryId` | `string` | yes | uuid |
| `brandId` | `string` | no | uuid |
| `imageIds` | `string[]` | no |  |
| `status` | `"DRAFT" \| "ACTIVE" \| "ARCHIVED"` | no | example `DRAFT` |
| `variants` | `VariantRequest[]` | no |  |

### PageResponseBarcodeLookupResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `content` | `BarcodeLookupResponse[]` |  |  |
| `page` | `number` |  |  |
| `size` | `number` |  |  |
| `totalElements` | `number` |  |  |
| `totalPages` | `number` |  |  |
| `first` | `boolean` |  |  |
| `last` | `boolean` |  |  |

### PageResponseBrandResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `content` | `BrandResponse[]` |  |  |
| `page` | `number` |  |  |
| `size` | `number` |  |  |
| `totalElements` | `number` |  |  |
| `totalPages` | `number` |  |  |
| `first` | `boolean` |  |  |
| `last` | `boolean` |  |  |

### PageResponseProductSummaryResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `content` | `ProductSummaryResponse[]` |  |  |
| `page` | `number` |  |  |
| `size` | `number` |  |  |
| `totalElements` | `number` |  |  |
| `totalPages` | `number` |  |  |
| `first` | `boolean` |  |  |
| `last` | `boolean` |  |  |

### PriceQr

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `variantId` | `string` |  | uuid |
| `sku` | `string` |  |  |
| `qrImage` | `string` |  |  |

### ProductResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `name` | `string` |  |  |
| `slug` | `string` |  |  |
| `description` | `string` |  |  |
| `status` | `"DRAFT" \| "ACTIVE" \| "ARCHIVED"` |  |  |
| `category` | `CatalogRef` |  |  |
| `brand` | `CatalogRef` |  |  |
| `imageIds` | `string[]` |  |  |
| `variants` | `VariantResponse[]` |  |  |
| `createdAt` | `string` |  | date-time |
| `updatedAt` | `string` |  | date-time |

### ProductSummaryResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `name` | `string` |  |  |
| `slug` | `string` |  |  |
| `categoryId` | `string` |  | uuid |
| `brandId` | `string` |  | uuid |
| `status` | `"DRAFT" \| "ACTIVE" \| "ARCHIVED"` |  |  |
| `mainImageId` | `string` |  | uuid |
| `createdAt` | `string` |  | date-time |
| `updatedAt` | `string` |  | date-time |

### ResolveVariantsRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `variantIds` | `string[]` | yes |  |

### SizeLine

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `variant` | `VariantRequest` | yes |  |
| `startingStock` | `number` | yes | example `10` |

### UpdateAttributeRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `name` | `string` | yes | example `Size` |

### UpdateProductRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `name` | `string` | yes | example `Basic Cotton Tee` |
| `slug` | `string` | no | example `basic-cotton-tee` |
| `description` | `string` | no |  |
| `categoryId` | `string` | yes | uuid |
| `brandId` | `string` | no | uuid |
| `imageIds` | `string[]` | no |  |

### UpdateProductStatusRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `status` | `"DRAFT" \| "ACTIVE" \| "ARCHIVED"` | yes | example `ACTIVE` |

### VariantRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `sku` | `string` | yes | example `TEE-BASIC-BLK-M` |
| `barcode` | `string` | no | example `8850000000017` |
| `attributes` | `map of string` | no | "size": "M", "colour": "Black" }, example `{` |
| `weightGrams` | `number` | no | example `180` |

### VariantResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `productId` | `string` |  | uuid |
| `sku` | `string` |  |  |
| `barcode` | `string` |  |  |
| `attributes` | `map of string` |  |  |
| `weightGrams` | `number` |  |  |
| `active` | `boolean` |  |  |
| `createdAt` | `string` |  | date-time |
| `updatedAt` | `string` |  | date-time |

## Error codes of this service

| Code | HTTP | Meaning |
| --- | --- | --- |
| `PRODUCT_NOT_FOUND` | 404 | Product not found |
| `VARIANT_NOT_FOUND` | 404 | Variant not found |
| `CATEGORY_NOT_FOUND` | 404 | Category not found |
| `BRAND_NOT_FOUND` | 404 | Brand not found |
| `ATTRIBUTE_NOT_FOUND` | 404 | Attribute not found |
| `ATTRIBUTE_VALUE_NOT_FOUND` | 404 | Attribute value not found |
| `SKU_ALREADY_EXISTS` | 409 | SKU already exists |
| `BARCODE_ALREADY_EXISTS` | 409 | Barcode already exists |
| `SLUG_ALREADY_EXISTS` | 409 | Slug already exists |
| `ATTRIBUTE_ALREADY_EXISTS` | 409 | Attribute code already exists |
| `ATTRIBUTE_VALUE_ALREADY_EXISTS` | 409 | Attribute value already exists |
| `CATEGORY_HAS_CHILDREN` | 409 | Category has subcategories |
| `CATEGORY_IN_USE` | 409 | Category has products |
| `BRAND_IN_USE` | 409 | Brand has products |
| `ATTRIBUTE_IN_USE` | 409 | Attribute is used by variants |
| `DUPLICATE_VARIANT` | 409 | Another variant has the same attributes |
| `CATEGORY_CYCLE` | 422 | Category cannot be moved under itself |
| `INVALID_STATUS_TRANSITION` | 422 | Status change not allowed |
| `PRODUCT_ARCHIVED` | 422 | Product is archived |
| `NO_ACTIVE_VARIANT` | 422 | Product needs at least one active variant |
| `INVALID_VARIANT_ATTRIBUTES` | 422 | Unknown attribute or value |

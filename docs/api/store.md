# Shop and warehouse data (store-service)

All paths start with `/api/v1`. General rules: [README.md](README.md).

## Admin stores

### GET /admin/stores

List stores. Store-scoped staff get their own stores only.

- Who: CASHIER, STORE_MANAGER, INVENTORY_CLERK, ADMIN, SUPER_ADMIN
- Query: `status` `"ACTIVE" | "INACTIVE" | "CLOSED"`, `page` `number`, `size` `number`, `sort` `string[]`
- Answer: [`PageResponseAdminStoreResponse`](#pageresponseadminstoreresponse)

### GET /admin/stores/{storeId}

Get a store.

- Who: CASHIER, STORE_MANAGER, INVENTORY_CLERK, ADMIN, SUPER_ADMIN
- Answer: [`AdminStoreResponse`](#adminstoreresponse)

### POST /admin/stores

Open a store. Publishes StoreCreated.

- Who: ADMIN, SUPER_ADMIN
- Body: [`CreateStoreRequest`](#createstorerequest)
- Answer: [`AdminStoreResponse`](#adminstoreresponse)

### PUT /admin/stores/{storeId}

Update store details.

- Who: STORE_MANAGER, ADMIN, SUPER_ADMIN
- Body: [`UpdateStoreRequest`](#updatestorerequest)
- Answer: [`AdminStoreResponse`](#adminstoreresponse)

### PATCH /admin/stores/{storeId}/status

Change status. CLOSED is final and publishes StoreClosed.

- Who: ADMIN, SUPER_ADMIN
- Body: [`UpdateStoreStatusRequest`](#updatestorestatusrequest)
- Answer: [`AdminStoreResponse`](#adminstoreresponse)

### PUT /admin/stores/{storeId}/opening-hours

Replace the opening hours.

- Who: STORE_MANAGER, ADMIN, SUPER_ADMIN
- Body: [`OpeningHoursRequest`](#openinghoursrequest)
- Answer: [`AdminStoreResponse`](#adminstoreresponse)

### GET /admin/stores/{storeId}/staff

Staff roster.

- Who: STORE_MANAGER, ADMIN, SUPER_ADMIN
- Answer: [`StoreStaffResponse[]`](#storestaffresponse)

### POST /admin/stores/{storeId}/staff

Add someone to the roster. Access to the store's data is granted separately in user-service (store_ids claim).

- Who: ADMIN, SUPER_ADMIN
- Body: [`AssignStaffRequest`](#assignstaffrequest)
- Answer: [`StoreStaffResponse`](#storestaffresponse)

### DELETE /admin/stores/{storeId}/staff/{userId}

Remove someone from the roster.

- Who: ADMIN, SUPER_ADMIN
- Answer: empty

## Admin warehouses

### GET /admin/warehouses

List warehouses.

- Who: CASHIER, STORE_MANAGER, INVENTORY_CLERK, ADMIN, SUPER_ADMIN
- Query: `status` `"ACTIVE" | "INACTIVE" | "CLOSED"`, `page` `number`, `size` `number`, `sort` `string[]`
- Answer: [`PageResponseAdminStoreResponse`](#pageresponseadminstoreresponse)

### GET /admin/warehouses/{warehouseId}

Get a warehouse.

- Who: CASHIER, STORE_MANAGER, INVENTORY_CLERK, ADMIN, SUPER_ADMIN
- Answer: [`AdminStoreResponse`](#adminstoreresponse)

### POST /admin/warehouses

Create a warehouse. Publishes StoreCreated with type WAREHOUSE.

- Who: ADMIN, SUPER_ADMIN
- Body: [`CreateStoreRequest`](#createstorerequest)
- Answer: [`AdminStoreResponse`](#adminstoreresponse)

### PUT /admin/warehouses/{warehouseId}

Update warehouse details.

- Who: STORE_MANAGER, ADMIN, SUPER_ADMIN
- Body: [`UpdateStoreRequest`](#updatestorerequest)
- Answer: [`AdminStoreResponse`](#adminstoreresponse)

### PATCH /admin/warehouses/{warehouseId}/status

Change status. CLOSED is final and publishes StoreClosed.

- Who: ADMIN, SUPER_ADMIN
- Body: [`UpdateStoreStatusRequest`](#updatestorestatusrequest)
- Answer: [`AdminStoreResponse`](#adminstoreresponse)

## Stores

### GET /stores

List stores. Sortable: name, code, province.

- Who: signed in
- Query: `province` `string`, `page` `number`, `size` `number`, `sort` `string[]`
- Answer: [`PageResponseStoreResponse`](#pageresponsestoreresponse)

### GET /stores/{storeId}

Get a store.

- Who: signed in
- Answer: [`StoreResponse`](#storeresponse)

## Data types

### AdminStoreResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `code` | `string` |  |  |
| `name` | `string` |  |  |
| `type` | `"STORE" \| "WAREHOUSE"` |  |  |
| `status` | `"ACTIVE" \| "INACTIVE" \| "CLOSED"` |  |  |
| `phone` | `string` |  |  |
| `addressLine` | `string` |  |  |
| `district` | `string` |  |  |
| `province` | `string` |  |  |
| `latitude` | `number` |  |  |
| `longitude` | `number` |  |  |
| `closedReason` | `string` |  |  |
| `closedAt` | `string` |  | date-time |
| `openingHours` | `OpeningHourResponse[]` |  |  |
| `createdAt` | `string` |  | date-time |
| `updatedAt` | `string` |  | date-time |

### AssignStaffRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `userId` | `string` | yes | uuid |
| `position` | `"CASHIER" \| "STORE_MANAGER" \| "INVENTORY_CLERK"` | yes |  |

### CreateStoreRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `code` | `string` | yes | example `PP-01` |
| `name` | `string` | yes | example `Zleark Toul Kork` |
| `phone` | `string` | no | example `+85512345678` |
| `addressLine` | `string` | no |  |
| `district` | `string` | no |  |
| `province` | `string` | no | example `Phnom Penh` |
| `latitude` | `number` | no |  |
| `longitude` | `number` | no |  |

### OpeningHourRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `dayOfWeek` | `"MONDAY" \| "TUESDAY" \| "WEDNESDAY" \| "THURSDAY" \| "FRIDAY" \| "SATURDAY" \| "SUNDAY"` | yes |  |
| `opensAt` | `string` | yes | time-local |
| `closesAt` | `string` | yes | time-local |

### OpeningHourResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `dayOfWeek` | `"MONDAY" \| "TUESDAY" \| "WEDNESDAY" \| "THURSDAY" \| "FRIDAY" \| "SATURDAY" \| "SUNDAY"` |  |  |
| `opensAt` | `string` |  | time-local |
| `closesAt` | `string` |  | time-local |

### OpeningHoursRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `hours` | `OpeningHourRequest[]` | yes |  |

### PageResponseAdminStoreResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `content` | `AdminStoreResponse[]` |  |  |
| `page` | `number` |  |  |
| `size` | `number` |  |  |
| `totalElements` | `number` |  |  |
| `totalPages` | `number` |  |  |
| `first` | `boolean` |  |  |
| `last` | `boolean` |  |  |

### PageResponseStoreResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `content` | `StoreResponse[]` |  |  |
| `page` | `number` |  |  |
| `size` | `number` |  |  |
| `totalElements` | `number` |  |  |
| `totalPages` | `number` |  |  |
| `first` | `boolean` |  |  |
| `last` | `boolean` |  |  |

### StoreResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `code` | `string` |  |  |
| `name` | `string` |  |  |
| `phone` | `string` |  |  |
| `addressLine` | `string` |  |  |
| `district` | `string` |  |  |
| `province` | `string` |  |  |
| `latitude` | `number` |  |  |
| `longitude` | `number` |  |  |
| `openingHours` | `OpeningHourResponse[]` |  |  |

### StoreStaffResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `storeId` | `string` |  | uuid |
| `userId` | `string` |  | uuid |
| `position` | `"CASHIER" \| "STORE_MANAGER" \| "INVENTORY_CLERK"` |  |  |
| `createdAt` | `string` |  | date-time |

### UpdateStoreRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `name` | `string` | yes |  |
| `phone` | `string` | no |  |
| `addressLine` | `string` | no |  |
| `district` | `string` | no |  |
| `province` | `string` | no |  |
| `latitude` | `number` | no |  |
| `longitude` | `number` | no |  |

### UpdateStoreStatusRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `status` | `"ACTIVE" \| "INACTIVE" \| "CLOSED"` | yes |  |
| `reason` | `string` | no |  |

## Error codes of this service

| Code | HTTP | Meaning |
| --- | --- | --- |
| `STORE_NOT_FOUND` | 404 | Store not found |
| `STORE_CODE_EXISTS` | 409 | Store code is already used |
| `STORE_CLOSED` | 409 | Store is closed |
| `INVALID_OPENING_HOURS` | 422 | Invalid opening hours |
| `STAFF_ALREADY_ASSIGNED` | 409 | Staff member is already assigned to this store |
| `STAFF_NOT_ASSIGNED` | 404 | Staff member is not assigned to this store |

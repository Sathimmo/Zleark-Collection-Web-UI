# Delivery fee and parcels (shipping-service)

All paths start with `/api/v1`. General rules: [README.md](README.md).

## Admin delivery zones

### GET /admin/delivery-zones

All zones, inactive ones too.

- Who: CASHIER, STORE_MANAGER, INVENTORY_CLERK, ADMIN, SUPER_ADMIN
- Answer: [`DeliveryZoneResponse[]`](#deliveryzoneresponse)

### POST /admin/delivery-zones

Create a zone.

- Who: ADMIN, SUPER_ADMIN
- Body: [`DeliveryZoneRequest`](#deliveryzonerequest)
- Answer: [`DeliveryZoneResponse`](#deliveryzoneresponse)

### PUT /admin/delivery-zones/{zoneId}

Replace a zone.

- Who: ADMIN, SUPER_ADMIN
- Body: [`DeliveryZoneRequest`](#deliveryzonerequest)
- Answer: [`DeliveryZoneResponse`](#deliveryzoneresponse)

### DELETE /admin/delivery-zones/{zoneId}

Stop delivering to a zone. Existing shipments keep it.

- Who: ADMIN, SUPER_ADMIN
- Answer: empty

## Admin shipments

### GET /admin/shipments

Search shipments. status=PENDING lists parcels to pack.

- Who: CASHIER, STORE_MANAGER, INVENTORY_CLERK, ADMIN, SUPER_ADMIN
- Query: `storeId` `string`, `status` `"WAITING" | "PENDING" | "SHIPPED" | "DELIVERED" | "RETURNED" | "CANCELLED"`, `page` `number`, `size` `number`, `sort` `string[]`
- Answer: [`PageResponseShipmentResponse`](#pageresponseshipmentresponse)

### GET /admin/shipments/{shipmentId}

Get a shipment.

- Who: CASHIER, STORE_MANAGER, INVENTORY_CLERK, ADMIN, SUPER_ADMIN
- Answer: [`ShipmentResponse`](#shipmentresponse)

### POST /admin/shipments/{shipmentId}/ship

Handed to the carrier.

- Who: CASHIER, STORE_MANAGER, INVENTORY_CLERK, ADMIN, SUPER_ADMIN
- Body: [`ShipRequest`](#shiprequest)
- Answer: [`ShipmentResponse`](#shipmentresponse)

### POST /admin/shipments/{shipmentId}/deliver

Delivered. Publishes ShipmentDelivered, which completes the order.

- Who: CASHIER, STORE_MANAGER, INVENTORY_CLERK, ADMIN, SUPER_ADMIN
- Answer: [`ShipmentResponse`](#shipmentresponse)

### POST /admin/shipments/orders/{orderId}/ship

Hand an order's parcel to the carrier. Called by order-service. Safe to repeat.

- Who: CASHIER, STORE_MANAGER, INVENTORY_CLERK, ADMIN, SUPER_ADMIN
- Body: [`ShipRequest`](#shiprequest)
- Answer: [`ShipmentResponse`](#shipmentresponse)

### POST /admin/shipments/orders/{orderId}/deliver

An order's parcel arrived. Called by order-service. Safe to repeat.

- Who: CASHIER, STORE_MANAGER, INVENTORY_CLERK, ADMIN, SUPER_ADMIN
- Answer: [`ShipmentResponse`](#shipmentresponse)

### POST /admin/shipments/{shipmentId}/return

Came back undelivered.

- Who: CASHIER, STORE_MANAGER, INVENTORY_CLERK, ADMIN, SUPER_ADMIN
- Answer: [`ShipmentResponse`](#shipmentresponse)

## Shipments

### GET /shipments/orders/{orderId}

The parcel of my order.

- Who: signed in
- Answer: [`ShipmentResponse`](#shipmentresponse)

## Shipping

### GET /shipping/zones

Where we deliver.

- Who: signed in
- Answer: [`DeliveryZoneResponse[]`](#deliveryzoneresponse)
- Used in: [services/checkout.service.ts](../../src/services/checkout.service.ts)

### POST /shipping/quote

Delivery fee for an order.

- Who: signed in
- Body: [`ShippingQuoteRequest`](#shippingquoterequest)
- Answer: [`ShippingQuoteResponse`](#shippingquoteresponse)

## Data types

### DeliveryZoneRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `name` | `string` | yes | example `Phnom Penh` |
| `provinces` | `string[]` | yes | "Phnom Penh", "Kandal" ], example `[` |
| `fee` | `number` | yes | example `1.5` |
| `currency` | `"USD" \| "KHR"` | yes |  |
| `freeFrom` | `number` | no | example `30` |
| `minDays` | `number` | yes |  |
| `maxDays` | `number` | yes |  |
| `active` | `boolean` | no |  |

### DeliveryZoneResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `name` | `string` |  |  |
| `provinces` | `string[]` |  |  |
| `fee` | `number` |  |  |
| `currency` | `"USD" \| "KHR"` |  |  |
| `freeFrom` | `number` |  |  |
| `minDays` | `number` |  |  |
| `maxDays` | `number` |  |  |
| `active` | `boolean` |  |  |

### PageResponseShipmentResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `content` | `ShipmentResponse[]` |  |  |
| `page` | `number` |  |  |
| `size` | `number` |  |  |
| `totalElements` | `number` |  |  |
| `totalPages` | `number` |  |  |
| `first` | `boolean` |  |  |
| `last` | `boolean` |  |  |

### ShipRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `carrier` | `string` | yes | example `J&T Express` |
| `trackingNumber` | `string` | no | example `JT0012345678` |

### ShipmentResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `orderId` | `string` |  | uuid |
| `orderNumber` | `string` |  |  |
| `storeId` | `string` |  | uuid |
| `status` | `"WAITING" \| "PENDING" \| "SHIPPED" \| "DELIVERED" \| "RETURNED" \| "CANCELLED"` |  |  |
| `carrier` | `string` |  |  |
| `trackingNumber` | `string` |  |  |
| `fee` | `number` |  |  |
| `currency` | `"USD" \| "KHR"` |  |  |
| `recipientName` | `string` |  |  |
| `recipientPhone` | `string` |  |  |
| `addressLine` | `string` |  |  |
| `district` | `string` |  |  |
| `province` | `string` |  |  |
| `shippedAt` | `string` |  | date-time |
| `deliveredAt` | `string` |  | date-time |
| `createdAt` | `string` |  | date-time |

### ShippingQuoteRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `province` | `string` | yes | example `Phnom Penh` |
| `currency` | `"USD" \| "KHR"` | yes |  |
| `subtotal` | `number` | yes |  |

### ShippingQuoteResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `zoneId` | `string` |  | uuid |
| `zoneName` | `string` |  |  |
| `fee` | `number` |  |  |
| `currency` | `"USD" \| "KHR"` |  |  |
| `minDays` | `number` |  |  |
| `maxDays` | `number` |  |  |

## Error codes of this service

| Code | HTTP | Meaning |
| --- | --- | --- |
| `ZONE_NOT_FOUND` | 404 | Delivery zone not found |
| `ZONE_NAME_EXISTS` | 409 | Delivery zone name is already used |
| `PROVINCE_NOT_SERVED` | 422 | We do not deliver to this province |
| `PROVINCE_IN_OTHER_ZONE` | 409 | A province can be in one active zone per currency |
| `SHIPMENT_NOT_FOUND` | 404 | Shipment not found |
| `INVALID_SHIPMENT_STATUS` | 409 | The shipment is not in the right status |

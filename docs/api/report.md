# Today page and reports (report-service)

All paths start with `/api/v1`. General rules: [README.md](README.md).

## Admin reports

### GET /admin/reports/today

The Today page. Sales of today and the last 7 days, the latest orders, and what waits for somebody.

- Who: STORE_MANAGER, ADMIN, SUPER_ADMIN
- Answer: [`TodayResponse`](#todayresponse)
- Used in: [services/report.service.ts](../../src/services/report.service.ts)

### GET /admin/reports

Which reports there are.

- Who: STORE_MANAGER, ADMIN, SUPER_ADMIN
- Answer: [`ReportInfoResponse[]`](#reportinforesponse)

### GET /admin/reports/{report}

Run a report. sales-summary, sales-daily, sales-by-store, top-products, stock, shifts or purchases. Default period: the last 30 days (Phnom Penh time).

- Who: STORE_MANAGER, ADMIN, SUPER_ADMIN
- Query: `from` `string`, `to` `string`, `storeId` `string`
- Answer: [`ReportResponse`](#reportresponse)

### GET /admin/reports/{report}/export

Download a report as XLSX or PDF.

- Who: STORE_MANAGER, ADMIN, SUPER_ADMIN
- Query: `from` `string`, `to` `string`, `storeId` `string`, `format` `"XLSX" | "PDF"`
- Answer: `string`
- Used in: [services/report.service.ts](../../src/services/report.service.ts)

## Data types

### DaySales

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `day` | `string` |  | date |
| `inStore` | `number` |  |  |
| `online` | `number` |  |  |
| `orders` | `number` |  |  |

### LatestOrder

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `orderNumber` | `string` |  |  |
| `channel` | `string` |  |  |
| `status` | `string` |  |  |
| `total` | `number` |  |  |
| `currency` | `string` |  |  |
| `createdAt` | `string` |  | date-time |

### LowStockItem

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `variantId` | `string` |  | uuid |
| `sku` | `string` |  |  |
| `name` | `string` |  |  |
| `canSell` | `number` |  |  |
| `warehouse` | `number` |  |  |
| `reorderLevel` | `number` |  |  |

### ReportInfoResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `report` | `string` |  |  |
| `title` | `string` |  |  |
| `hasPeriod` | `boolean` |  |  |

### ReportResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `report` | `string` |  |  |
| `title` | `string` |  |  |
| `from` | `string` |  | date |
| `to` | `string` |  | date |
| `columns` | `string[]` |  |  |
| `rows` | `map of unknown[]` |  |  |

### TodayResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `day` | `string` |  | date |
| `currency` | `string` |  |  |
| `salesToday` | `number` |  |  |
| `inStore` | `number` |  |  |
| `online` | `number` |  |  |
| `orders` | `number` |  |  |
| `averageOrder` | `number` |  |  |
| `last7Days` | `DaySales[]` |  |  |
| `latestOrders` | `LatestOrder[]` |  |  |
| `ordersToPack` | `number` |  |  |
| `lowStock` | `number` |  |  |
| `lowStockItems` | `LowStockItem[]` |  |  |
| `priceSuggestions` | `number` |  |  |
| `refundsWaiting` | `number` |  |  |
| `unavailable` | `string[]` |  |  |

## Error codes of this service

| Code | HTTP | Meaning |
| --- | --- | --- |
| `REPORT_NOT_FOUND` | 404 | Report not found |
| `INVALID_PERIOD` | 422 | Invalid period |

# Pictures (media-service)

All paths start with `/api/v1`. General rules: [README.md](README.md).

## Admin media

### GET /admin/media

Search files. Sortable: createdAt, sizeBytes, fileName.

- Who: ADMIN, SUPER_ADMIN
- Query: `kind` `"IMAGE" | "DOCUMENT"`, `ownerId` `string`, `page` `number`, `size` `number`, `sort` `string[]`
- Answer: [`PageResponseMediaResponse`](#pageresponsemediaresponse)

### POST /admin/media/documents

Upload a private PDF. For example a supplier invoice.

- Who: INVENTORY_CLERK, STORE_MANAGER, ADMIN, SUPER_ADMIN
- Body: `{ file: string }` as multipart/form-data
- Answer: [`MediaResponse`](#mediaresponse)

### DELETE /admin/media/{mediaId}

Delete any file.

- Who: ADMIN, SUPER_ADMIN
- Answer: empty

## Media

### POST /media

Upload an image. JPEG or PNG, at most 10 MB. Stored in three sizes without metadata.

- Who: signed in
- Body: `{ file: string }` as multipart/form-data
- Answer: [`MediaResponse`](#mediaresponse)
- Used in: [services/products.service.ts](../../src/services/products.service.ts)

### GET /media/files/{mediaId}

Show an image. No login. Redirects to a signed URL. size: THUMB, MEDIUM or LARGE.

- Who: no login
- Query: `size` `"THUMB" | "MEDIUM" | "LARGE"`
- Answer: empty
- Used in: [app/api/media/[id]/route.ts](../../src/app/api/media/[id]/route.ts)

### GET /media/{mediaId}/url

Signed URL of my file.

- Who: signed in
- Answer: [`SignedUrlResponse`](#signedurlresponse)

### DELETE /media/{mediaId}

Delete my file.

- Who: signed in
- Answer: empty

## Data types

### MediaResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `kind` | `"IMAGE" \| "DOCUMENT"` |  |  |
| `fileName` | `string` |  |  |
| `contentType` | `string` |  |  |
| `sizeBytes` | `number` |  |  |
| `width` | `number` |  |  |
| `height` | `number` |  |  |
| `url` | `string` |  |  |
| `ownerId` | `string` |  |  |
| `createdAt` | `string` |  | date-time |

### PageResponseMediaResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `content` | `MediaResponse[]` |  |  |
| `page` | `number` |  |  |
| `size` | `number` |  |  |
| `totalElements` | `number` |  |  |
| `totalPages` | `number` |  |  |
| `first` | `boolean` |  |  |
| `last` | `boolean` |  |  |

### SignedUrlResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `url` | `string` |  | uri |
| `expiresAt` | `string` |  | date-time |

## Error codes of this service

| Code | HTTP | Meaning |
| --- | --- | --- |
| `MEDIA_NOT_FOUND` | 404 | File not found |
| `UNSUPPORTED_FILE` | 422 | Only JPEG and PNG images, and PDF documents from staff, are accepted |
| `FILE_TOO_LARGE` | 422 | The file is too large |
| `STORAGE_UNAVAILABLE` | 503 | File storage is unavailable |

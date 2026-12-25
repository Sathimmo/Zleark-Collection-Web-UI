# Messages to customers (notification-service)

All paths start with `/api/v1`. General rules: [README.md](README.md).

**Not started by `scripts/backend.sh` and not used by the app.** There are no TypeScript types for it.

## Admin notifications

### GET /admin/notifications

Search notifications. status=FAILED lists what was given up.

- Who: ADMIN, SUPER_ADMIN
- Query: `status NotificationStatus`, `channel NotificationChannel`
- Query: `page`, `size`, `sort`
- Answer: page of [`NotificationResponse`](#notificationresponse)

### POST /admin/notifications/{notificationId}/retry

Send a failed notification again.

- Who: ADMIN, SUPER_ADMIN
- Answer: [`NotificationResponse`](#notificationresponse)

## Admin notification templates

### GET /admin/notification-templates

All templates.

- Who: ADMIN, SUPER_ADMIN
- Answer: list of [`TemplateResponse`](#templateresponse)

### PUT /admin/notification-templates/{templateId}

Change a template. active=false stops these messages.

- Who: ADMIN, SUPER_ADMIN
- Body: [`UpdateTemplateRequest`](#updatetemplaterequest)
- Answer: [`TemplateResponse`](#templateresponse)

## Notifications

### GET /notifications

My messages.

- Who: signed in
- Query: `unread boolean`
- Query: `page`, `size`, `sort`
- Answer: page of [`InboxResponse`](#inboxresponse)

### POST /notifications/{notificationId}/read

Mark one as read.

- Who: signed in
- Answer: empty

### POST /notifications/read-all

Mark all as read.

- Who: signed in
- Answer: empty

### GET /notifications/settings

My settings.

- Who: signed in
- Answer: [`ContactSettingsResponse`](#contactsettingsresponse)

### PUT /notifications/settings

Switch channels on or off. Messages in the app are always kept.

- Who: signed in
- Body: [`ContactSettingsRequest`](#contactsettingsrequest)
- Answer: [`ContactSettingsResponse`](#contactsettingsresponse)

### POST /notifications/devices

Register this device for push.

- Who: signed in
- Body: [`DeviceRequest`](#devicerequest)
- Answer: [`ContactSettingsResponse`](#contactsettingsresponse)

### POST /notifications/devices/remove

Remove a device, for example on logout.

- Who: signed in
- Body: [`DeviceRequest`](#devicerequest)
- Answer: empty

## Data types

### ContactSettingsRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `emailEnabled` | `boolean` | yes |  |
| `smsEnabled` | `boolean` | yes |  |
| `pushEnabled` | `boolean` | yes |  |

### ContactSettingsResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `emailEnabled` | `boolean` | yes |  |
| `smsEnabled` | `boolean` | yes |  |
| `pushEnabled` | `boolean` | yes |  |
| `devices` | `number` | yes |  |

### DeviceRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `token` | `string` | yes |  |

### InboxResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string (uuid)` | yes |  |
| `templateCode` | `string` | yes |  |
| `subject` | `string` | yes |  |
| `body` | `string` | yes |  |
| `payload` | `map of string` | yes |  |
| `createdAt` | `string (date-time)` | yes |  |
| `readAt` | `string (date-time)` | yes |  |

### NotificationResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string (uuid)` | yes |  |
| `userId` | `string (uuid)` | yes |  |
| `channel` | `NotificationChannel` | yes |  |
| `templateCode` | `string` | yes |  |
| `subject` | `string` | yes |  |
| `status` | `NotificationStatus` | yes |  |
| `attempts` | `number` | yes |  |
| `lastError` | `string` | yes |  |
| `nextAttemptAt` | `string (date-time)` | yes |  |
| `sentAt` | `string (date-time)` | yes |  |
| `createdAt` | `string (date-time)` | yes |  |

### TemplateResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string (uuid)` | yes |  |
| `code` | `string` | yes |  |
| `channel` | `NotificationChannel` | yes |  |
| `subject` | `string` | yes |  |
| `body` | `string` | yes |  |
| `active` | `boolean` | yes |  |
| `updatedAt` | `string (date-time)` | yes |  |

### UpdateTemplateRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `subject` | `string` | yes |  |
| `body` | `string` | yes |  |
| `active` | `boolean` | yes |  |

## Error codes of this service

| Code | HTTP | Meaning |
| --- | --- | --- |
| `NOTIFICATION_NOT_FOUND` | 404 | Notification not found |
| `TEMPLATE_NOT_FOUND` | 404 | Template not found |
| `NOT_RETRYABLE` | 409 | Only failed notifications can be sent again |
| `TOO_MANY_DEVICES` | 422 | Too many devices |

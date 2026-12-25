# Log in, account, staff (user-service)

All paths start with `/api/v1`. General rules: [README.md](README.md).

## Staff

### GET /admin/staff

Staff. q matches name, email or phone.

- Who: ADMIN, SUPER_ADMIN
- Query: `q` `string`, `status` `"ACTIVE" | "DISABLED"`, `page` `number`, `size` `number`, `sort` `string[]`
- Answer: [`PageResponseStaffResponse`](#pageresponsestaffresponse)
- Used in: [services/staff.service.ts](../../src/services/staff.service.ts)

### POST /admin/staff

Add staff. Makes the username, and emails a link to set a password. CASHIER gets the shop, STORE_MANAGER and INVENTORY_CLERK the shop and the warehouse. ADMIN and SUPER_ADMIN: only by a SUPER_ADMIN.

- Who: ADMIN, SUPER_ADMIN
- Query: `caller` (required) `AuthenticatedUser`
- Body: [`AddStaffRequest`](#addstaffrequest)
- Answer: [`StaffResponse`](#staffresponse)
- Used in: [services/staff.service.ts](../../src/services/staff.service.ts)

### PUT /admin/staff/{staffId}

Edit staff. Name, phone, role, and the account on or off. Off also ends the login sessions. The last SUPER_ADMIN stays (409 LAST_SUPER_ADMIN).

- Who: ADMIN, SUPER_ADMIN
- Query: `caller` (required) `AuthenticatedUser`
- Body: [`EditStaffRequest`](#editstaffrequest)
- Answer: [`StaffResponse`](#staffresponse)
- Used in: [services/staff.service.ts](../../src/services/staff.service.ts)

## Admin users

### GET /admin/users

Search users. q matches name, email or phone. Sortable: createdAt, updatedAt, firstName, lastName, email, status, type.

- Who: ADMIN, SUPER_ADMIN
- Query: `q` `string`, `type` `"CUSTOMER" | "STAFF"`, `status` `"ACTIVE" | "DISABLED"`, `storeId` `string`, `page` `number`, `size` `number`, `sort` `string[]`
- Answer: [`PageResponseAdminUserResponse`](#pageresponseadminuserresponse)

### GET /admin/users/{userId}

Get a user with Keycloak roles and store assignments.

- Who: ADMIN, SUPER_ADMIN
- Answer: [`AdminUserResponse`](#adminuserresponse)

### POST /admin/users

Create a staff user in Keycloak. Sets realm roles and store_ids, creates the STAFF profile and publishes UserRegistered. ADMIN and SUPER_ADMIN callers have the same powers.

- Who: ADMIN, SUPER_ADMIN
- Query: `caller` (required) `AuthenticatedUser`
- Body: [`CreateStaffRequest`](#createstaffrequest)
- Answer: [`AdminUserResponse`](#adminuserresponse)

### PUT /admin/users/{userId}/roles

Replace staff roles. Assignments for removed store-scoped roles are dropped.

- Who: ADMIN, SUPER_ADMIN
- Query: `caller` (required) `AuthenticatedUser`
- Body: [`AssignRolesRequest`](#assignrolesrequest)
- Answer: [`AdminUserResponse`](#adminuserresponse)

### PUT /admin/users/{userId}/stores

Replace store assignments. Updates the store_ids attribute in Keycloak and grants missing store-scoped roles. Takes effect on the user's next token.

- Who: ADMIN, SUPER_ADMIN
- Query: `caller` (required) `AuthenticatedUser`
- Body: [`AssignStoresRequest`](#assignstoresrequest)
- Answer: [`AdminUserResponse`](#adminuserresponse)

### PATCH /admin/users/{userId}/status

Enable or disable a user. Disabled users cannot log in to Keycloak.

- Who: ADMIN, SUPER_ADMIN
- Query: `caller` (required) `AuthenticatedUser`
- Body: [`UpdateStatusRequest`](#updatestatusrequest)
- Answer: [`AdminUserResponse`](#adminuserresponse)

## Auth

### POST /auth/register

Sign up as a customer. Creates the Keycloak account (role CUSTOMER) and the profile, and publishes UserRegistered. Then sign in with POST /api/v1/auth/login. Username or email taken → 409 USER_ALREADY_EXISTS.

- Who: no login
- Body: [`RegisterRequest`](#registerrequest)
- Answer: [`UserProfileResponse`](#userprofileresponse)
- Used in: [services/account.service.ts](../../src/services/account.service.ts)

### POST /auth/login

Sign in and get an access token. Body as JSON or as a form. Any failure is 401 INVALID_CREDENTIALS. After 5 wrong passwords the account is locked for a while.

- Who: no login
- Body: [`LoginRequest`](#loginrequest) as application/x-www-form-urlencoded
- Answer: [`LoginResponse`](#loginresponse)
- Used in: [lib/login-tokens.ts](../../src/lib/login-tokens.ts)

### POST /auth/refresh

Get a new access token. With the refreshToken of the last answer. 401 SESSION_ENDED: sign in again.

- Who: no login
- Body: [`RefreshRequest`](#refreshrequest)
- Answer: [`LoginResponse`](#loginresponse)
- Used in: [lib/login-tokens.ts](../../src/lib/login-tokens.ts)

### POST /auth/forgot-password

Forgot password. Always the same answer. If the email has an active account, a link to set a new password is on its way; at most 3 an hour for one email.

- Who: no login
- Body: [`ForgotPasswordRequest`](#forgotpasswordrequest)
- Answer: [`MessageResponse`](#messageresponse)
- Used in: [services/account.service.ts](../../src/services/account.service.ts)

## Me

### GET /users/me

Get my profile. Creates the profile from the token claims on the first call.

- Who: signed in
- Query: `user` (required) `AuthenticatedUser`
- Answer: [`UserProfileResponse`](#userprofileresponse)
- Used in: [services/account.service.ts](../../src/services/account.service.ts)

### PUT /users/me

Update my name and phone. Publishes UserUpdated.

- Who: signed in
- Query: `user` (required) `AuthenticatedUser`
- Body: [`UpdateProfileRequest`](#updateprofilerequest)
- Answer: [`UserProfileResponse`](#userprofileresponse)
- Used in: [services/account.service.ts](../../src/services/account.service.ts)

## My addresses

### GET /users/me/addresses

List my addresses. Default first, then oldest first.

- Who: signed in
- Query: `user` (required) `AuthenticatedUser`
- Answer: [`AddressResponse[]`](#addressresponse)

### GET /users/me/addresses/{addressId}

Get one of my addresses.

- Who: signed in
- Query: `user` (required) `AuthenticatedUser`
- Answer: [`AddressResponse`](#addressresponse)

### POST /users/me/addresses

Add an address. The first address becomes the default.

- Who: signed in
- Query: `user` (required) `AuthenticatedUser`
- Body: [`AddressRequest`](#addressrequest)
- Answer: [`AddressResponse`](#addressresponse)

### PUT /users/me/addresses/{addressId}

Replace an address. isDefault=true moves the default here.

- Who: signed in
- Query: `user` (required) `AuthenticatedUser`
- Body: [`AddressRequest`](#addressrequest)
- Answer: [`AddressResponse`](#addressresponse)

### DELETE /users/me/addresses/{addressId}

Delete an address. Deleting the default promotes the oldest remaining one.

- Who: signed in
- Query: `user` (required) `AuthenticatedUser`
- Answer: empty

## ?

### POST /auth/logout

Log out. Ends the session of this refreshToken. Also 204 when the session is already over. An access token that is already out works until it expires, at most 5 minutes.

**Not on backend branch `main`**, only on branch `web` (commit 6a138d4). The app needs it.

- Who: signed in
- Body: [`RefreshRequest`](#refreshrequest)
- Answer: empty
- Used in: [actions/auth.action.ts](../../src/actions/auth.action.ts)

## Data types

### AddStaffRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `fullName` | `string` | yes | example `Dara Sok` |
| `phone` | `string` | yes | example `+855 12 000 111` |
| `email` | `string` | yes | email, example `dara@example.com` |
| `role` | `"CASHIER" \| "STORE_MANAGER" \| "INVENTORY_CLERK" \| "ADMIN" \| "SUPER_ADMIN"` | yes | example `CASHIER` |

### AddressRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `label` | `string` | yes | example `Home` |
| `line` | `string` | yes | example `#12, St. 271` |
| `district` | `string` | yes | example `Toul Kork` |
| `province` | `string` | yes | example `Phnom Penh` |
| `latitude` | `number` | no | example `11.5768` |
| `longitude` | `number` | no | example `104.8922` |
| `isDefault` | `boolean` | no | example `true` |

### AddressResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `label` | `string` |  |  |
| `line` | `string` |  |  |
| `district` | `string` |  |  |
| `province` | `string` |  |  |
| `latitude` | `number` |  |  |
| `longitude` | `number` |  |  |
| `isDefault` | `boolean` |  |  |
| `createdAt` | `string` |  | date-time |
| `updatedAt` | `string` |  | date-time |

### AdminUserResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `keycloakId` | `string` |  |  |
| `type` | `"CUSTOMER" \| "STAFF"` |  |  |
| `firstName` | `string` |  |  |
| `lastName` | `string` |  |  |
| `email` | `string` |  |  |
| `phone` | `string` |  |  |
| `status` | `"ACTIVE" \| "DISABLED"` |  |  |
| `roles` | `("CASHIER" \| "STORE_MANAGER" \| "INVENTORY_CLERK" \| "ADMIN" \| "SUPER_ADMIN")[]` |  |  |
| `assignments` | `StaffAssignmentResponse[]` |  |  |
| `createdAt` | `string` |  | date-time |
| `updatedAt` | `string` |  | date-time |

### AssignRolesRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `roles` | `("CASHIER" \| "STORE_MANAGER" \| "INVENTORY_CLERK" \| "ADMIN" \| "SUPER_ADMIN")[]` | yes | "CASHIER", "STORE_MANAGER" ], example `[` |

### AssignStoresRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `assignments` | `Assignment[]` | yes |  |

### Assignment

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `storeId` | `string` | yes | uuid, example `01936f3e-0000-7000-8000-000000000001` |
| `role` | `"CASHIER" \| "STORE_MANAGER" \| "INVENTORY_CLERK"` | yes | example `CASHIER` |

### CreateStaffRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `username` | `string` | yes | example `cashier.tk` |
| `email` | `string` | yes | email, example `cashier.tk@zleark.local` |
| `firstName` | `string` | yes | example `Dara` |
| `lastName` | `string` | yes | example `Sok` |
| `phone` | `string` | no | example `+855 12 000 111` |
| `temporaryPassword` | `string` | yes | example `ChangeMe-123` |
| `roles` | `("CASHIER" \| "STORE_MANAGER" \| "INVENTORY_CLERK" \| "ADMIN" \| "SUPER_ADMIN")[]` | yes | "CASHIER" ], example `[` |
| `storeIds` | `string[]` | no | "01936f3e-0000-7000-8000-000000000001" ], example `[` |

### EditStaffRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `fullName` | `string` | yes | example `Dara Sok` |
| `phone` | `string` | yes | example `+855 12 000 111` |
| `role` | `"CASHIER" \| "STORE_MANAGER" \| "INVENTORY_CLERK" \| "ADMIN" \| "SUPER_ADMIN"` | yes | example `STORE_MANAGER` |
| `active` | `boolean` | yes |  |

### ForgotPasswordRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `email` | `string` | yes | email, example `dara@example.com` |

### LoginRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `username` | `string` | yes | example `customer1` |
| `password` | `string` | yes | password |

### LoginResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `accessToken` | `string` |  |  |
| `tokenType` | `string` |  | example `Bearer` |
| `expiresIn` | `number` |  | example `300` |
| `refreshToken` | `string` |  |  |

### MessageResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `message` | `string` |  |  |

### PageResponseAdminUserResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `content` | `AdminUserResponse[]` |  |  |
| `page` | `number` |  |  |
| `size` | `number` |  |  |
| `totalElements` | `number` |  |  |
| `totalPages` | `number` |  |  |
| `first` | `boolean` |  |  |
| `last` | `boolean` |  |  |

### PageResponseStaffResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `content` | `StaffResponse[]` |  |  |
| `page` | `number` |  |  |
| `size` | `number` |  |  |
| `totalElements` | `number` |  |  |
| `totalPages` | `number` |  |  |
| `first` | `boolean` |  |  |
| `last` | `boolean` |  |  |

### RefreshRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `refreshToken` | `string` | yes |  |

### RegisterRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `username` | `string` | yes | example `sokha` |
| `email` | `string` | yes | email, example `sokha@example.com` |
| `firstName` | `string` | yes | example `Sokha` |
| `lastName` | `string` | yes | example `Chan` |
| `phone` | `string` | no | example `+855 12 345 678` |
| `password` | `string` | yes | password |

### StaffAssignmentResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `storeId` | `string` |  | uuid |
| `role` | `"CASHIER" \| "STORE_MANAGER" \| "INVENTORY_CLERK" \| "ADMIN" \| "SUPER_ADMIN"` |  |  |

### StaffResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `fullName` | `string` |  |  |
| `phone` | `string` |  |  |
| `email` | `string` |  |  |
| `role` | `"CASHIER" \| "STORE_MANAGER" \| "INVENTORY_CLERK" \| "ADMIN" \| "SUPER_ADMIN"` |  |  |
| `active` | `boolean` |  |  |
| `createdAt` | `string` |  | date-time |
| `username` | `string` |  |  |
| `passwordEmailSent` | `boolean` |  |  |

### UpdateProfileRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `firstName` | `string` | yes | example `Sokha` |
| `lastName` | `string` | yes | example `Chan` |
| `phone` | `string` | no | example `+855 12 345 678` |

### UpdateStatusRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `status` | `"ACTIVE" \| "DISABLED"` | yes | example `DISABLED` |

### UserProfileResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string` |  | uuid |
| `type` | `"CUSTOMER" \| "STAFF"` |  |  |
| `firstName` | `string` |  |  |
| `lastName` | `string` |  |  |
| `email` | `string` |  |  |
| `phone` | `string` |  |  |
| `status` | `"ACTIVE" \| "DISABLED"` |  |  |
| `createdAt` | `string` |  | date-time |
| `updatedAt` | `string` |  | date-time |

## Error codes of this service

| Code | HTTP | Meaning |
| --- | --- | --- |
| `USER_NOT_FOUND` | 404 | User not found |
| `ADDRESS_NOT_FOUND` | 404 | Address not found |
| `USER_DISABLED` | 403 | User account is disabled |
| `ADDRESS_LIMIT_REACHED` | 422 | Too many addresses |
| `USER_ALREADY_EXISTS` | 409 | Username or email already exists |
| `INVALID_STAFF_ASSIGNMENT` | 422 | Roles and stores do not match |
| `ROLE_CHANGE_NOT_ALLOWED` | 403 | Caller may not grant or change these roles |
| `SELF_MODIFICATION_NOT_ALLOWED` | 422 | Admins cannot change their own roles or status |
| `IDENTITY_PROVIDER_UNAVAILABLE` | 503 | Keycloak is unavailable |
| `LAST_SUPER_ADMIN` | 409 | The last SUPER_ADMIN must stay |
| `SESSION_ENDED` | 401 | Sign in again |
| `INVALID_CREDENTIALS` | 401 | Invalid username or password |

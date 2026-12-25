# Reviews (review-service)

All paths start with `/api/v1`. General rules: [README.md](README.md).

**Not started by `scripts/backend.sh` and not used by the app.** There are no TypeScript types for it.

## Admin reviews

### GET /admin/reviews

Search reviews. status=PENDING is the moderation queue.

- Who: STORE_MANAGER, ADMIN, SUPER_ADMIN
- Query: `status ReviewStatus`, `productId UUID`
- Query: `page`, `size`, `sort`
- Answer: page of [`OwnReviewResponse`](#ownreviewresponse)

### POST /admin/reviews/{reviewId}/approve

Approve. Shows the review and publishes ReviewApproved.

- Who: STORE_MANAGER, ADMIN, SUPER_ADMIN
- Answer: [`OwnReviewResponse`](#ownreviewresponse)

### POST /admin/reviews/{reviewId}/reject

Reject. Also hides a review that was approved before.

- Who: STORE_MANAGER, ADMIN, SUPER_ADMIN
- Body: [`RejectReviewRequest`](#rejectreviewrequest)
- Answer: [`OwnReviewResponse`](#ownreviewresponse)

## Reviews

### GET /reviews/products/{productId}

Approved reviews of a product. Sortable: createdAt, rating.

- Who: no login
- Query: `page`, `size`, `sort`
- Answer: page of [`ReviewResponse`](#reviewresponse)

### GET /reviews/products/{productId}/summary

Average rating and stars of a product.

- Who: no login
- Answer: [`RatingSummaryResponse`](#ratingsummaryresponse)

### GET /reviews/mine

My reviews.

- Who: no login
- Query: `page`, `size`, `sort`
- Answer: page of [`OwnReviewResponse`](#ownreviewresponse)

### POST /reviews

Write a review. One per product. Visible after approval.

- Who: CUSTOMER
- Body: [`CreateReviewRequest`](#createreviewrequest)
- Answer: [`OwnReviewResponse`](#ownreviewresponse)

### PUT /reviews/{reviewId}

Change my review. It has to be approved again.

- Who: signed in
- Body: [`ReviewContent`](#reviewcontent)
- Answer: [`OwnReviewResponse`](#ownreviewresponse)

### DELETE /reviews/{reviewId}

Delete my review.

- Who: signed in
- Answer: empty

## Data types

### CreateReviewRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `productId` | `string (uuid)` | yes |  |
| `variantId` | `string (uuid)` | no |  |
| `content` | `ReviewContent` | yes |  |

### OwnReviewResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string (uuid)` | yes |  |
| `productId` | `string (uuid)` | yes |  |
| `variantId` | `string (uuid)` | yes |  |
| `customerId` | `string (uuid)` | yes |  |
| `displayName` | `string` | yes |  |
| `rating` | `number` | yes |  |
| `title` | `string` | yes |  |
| `body` | `string` | yes |  |
| `imageIds` | `string (uuid)[]` | yes |  |
| `status` | `ReviewStatus` | yes |  |
| `moderationNote` | `string` | yes |  |
| `moderatedAt` | `string (date-time)` | yes |  |
| `createdAt` | `string (date-time)` | yes |  |

### RatingSummaryResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `productId` | `string (uuid)` | yes |  |
| `reviewCount` | `number` | yes |  |
| `average` | `number` | yes |  |
| `histogram` | `map of number` | yes |  |

### RejectReviewRequest

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `note` | `string` | yes |  |

### ReviewContent

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `displayName` | `string` | yes |  |
| `rating` | `number` | yes |  |
| `title` | `string` | no |  |
| `body` | `string` | no |  |
| `imageIds` | `string (uuid)[]` | no |  |

### ReviewResponse

| Field | Type | Required | Note |
| --- | --- | --- | --- |
| `id` | `string (uuid)` | yes |  |
| `productId` | `string (uuid)` | yes |  |
| `variantId` | `string (uuid)` | yes |  |
| `displayName` | `string` | yes |  |
| `rating` | `number` | yes |  |
| `title` | `string` | yes |  |
| `body` | `string` | yes |  |
| `imageIds` | `string (uuid)[]` | yes |  |
| `createdAt` | `string (date-time)` | yes |  |

## Error codes of this service

| Code | HTTP | Meaning |
| --- | --- | --- |
| `REVIEW_NOT_FOUND` | 404 | Review not found |
| `ALREADY_REVIEWED` | 409 | You have reviewed this product already |
| `ALREADY_MODERATED` | 409 | The review was moderated already |

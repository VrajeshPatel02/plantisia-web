# Frontend API Reference

This document describes the JSON HTTP API implemented by the Spring Boot backend. It is intended as an integration guide for frontend agents and developers. The contract is based on the controllers and DTOs in `src/main/java/com/nikyfarm`.

## Base URL and conventions

- API paths are relative to the backend origin, for example `https://<host>/api/products`.
- Send and receive JSON as `application/json`, except for the multipart routes listed below.
- Authenticated routes use `Authorization: Bearer <token>` with the `token` returned by login/registration. Tokens are stateless JWTs; the refresh token is sent in the JSON body to refresh/logout.
- IDs are numeric. Dates are ISO-8601 strings. Monetary values are decimal numbers (JSON numbers; avoid binary floating point when doing calculations).
- A successful `204 No Content` response has no body. `201 Created` means a resource was created. `202 Accepted` is used for registration and verification-email requests.
- The standard API error body is described under [Errors](#errors).
- Spring `Page<T>` responses include `content`, `totalElements`, `totalPages`, `size`, `number` (zero-based page), `numberOfElements`, `first`, `last`, `empty`, and pageable/sort metadata.

### Authentication levels

`Public` means no JWT required. `Customer` means a customer JWT is expected (some address operations also allow admins). `Admin` means a JWT with the `ADMIN` role is required. The security configuration allows `GET` catalog routes publicly and generally requires `ADMIN` for other `/api/**` routes unless specifically listed here.

## Endpoint index

| Area | Routes |
|---|---|
| Authentication | `/api/auth/**` |
| Catalog and categories | `/api/categories`, `/api/products`, `/api/attributes` |
| Cart, wishlist, addresses | `/api/me/**`, `/api/addresses/**` |
| Orders, payments, coupons | `/api/orders/**`, `/api/payments/**`, `/api/coupons/**` |
| Reviews and review media | `/api/products/{id}/reviews`, `/api/reviews/**`, `/api/review-images/**` |
| User profile/admin users | `/api/users/**` |
| Banners and legal documents | `/api/app/banners`, `/api/legal/**`, `/api/admin/legal/**` |
| Sitemaps | `/sitemap*.xml` |

## Authentication

| Method and path | Access | Request | Success |
|---|---|---|---|
| `POST /api/auth/register` | Public | JSON `RegisterRequest` | `202`, empty body. User receives verification instructions. |
| `POST /api/auth/verify-email` | Public | `{ "email": "…", "code": "123456" }` | `204`, empty body. |
| `POST /api/auth/resend-verification` | Public | `{ "email": "…" }` | `202`, empty body. |
| `POST /api/auth/login` | Public | `{ "email": "…", "password": "…" }` | `200 AuthResponse` |
| `POST /api/auth/google` | Public | `{ "idToken": "<Google ID token>" }` | `200 AuthResponse` |
| `POST /api/auth/refresh` | Public | `{ "refreshToken": "…" }` | `200 AuthResponse` (rotated token pair). |
| `POST /api/auth/logout` | Public | `{ "refreshToken": "…" }` | `204`, empty body. |
| `POST /api/auth/forgot-password` | Public | `{ "email": "…" }` | `202`, empty body. Response intentionally does not disclose whether the address has an account. |
| `POST /api/auth/verify-reset-code` | Public | `{ "email": "…", "code": "123456" }` | `204`, empty body. |
| `POST /api/auth/reset-password` | Public | `{ "email": "…", "code": "123456", "newPassword": "…" }` | `204`, empty body. |
| `GET /api/auth/google/authorize?platform=web` | Public | Optional query `platform` (defaults to `web`) | `302` redirect to Google authorization. Follow the redirect in a browser; do not call it as a normal JSON fetch. |
| `GET /api/auth/google/callback?code=…&state=…` | Public/provider callback | Google callback query; `error` may be present instead | `302` redirect back to the client with an OAuth handoff result. |
| `POST /api/auth/google/exchange` | Public | `{ "code": "<one-time handoff code>" }` | `200 AuthResponse` |

`RegisterRequest`: `{ name, email, phoneNumber?, password }`. `name` max 150, email max 255, phone max 32, password 8–100 characters.

`AuthResponse`: `{ token, refreshToken, tokenType, userId, name, email, phoneNumber, role, expiresAt, refreshExpiresAt }`. `role` is an enum such as `CUSTOMER` or `ADMIN`; use `tokenType` (normally `Bearer`) when constructing the Authorization header.

## Catalog and categories

Catalog reads are public. Catalog mutations and image uploads require an admin JWT.

| Method and path | Access | Request | Success |
|---|---|---|---|
| `GET /api/categories` | Public | — | `200 Category[]` |
| `GET /api/categories/{id}` | Public | Path ID | `200 Category` |
| `GET /api/categories/slug/{slug}` | Public | Path slug | `200 Category` |
| `POST /api/categories` | Admin | `multipart/form-data`: `request` JSON part (`CategoryRequest`), optional `file` image | `201 Category` |
| `PUT /api/categories/{id}` | Admin | Same multipart parts as create | `200 Category` |
| `DELETE /api/categories/{id}` | Admin | Path ID | `204`, empty body |
| `GET /api/products` | Public | Query: `categoryId?`, `search?`, `page=0`, `size=20` (1–100), `sortBy=createdAt`, `direction=DESC` | `200 Page<Product>` |
| `GET /api/products/{id}` | Public | Path ID | `200 Product` |
| `GET /api/products/slug/{slug}` | Public | Path slug | `200 Product` |
| `POST /api/products` | Admin | JSON `ProductRequest` | `201 Product` |
| `PUT /api/products/{id}` | Admin | JSON `ProductRequest` | `200 Product` |
| `DELETE /api/products/{id}` | Admin | Path ID | `204`, empty body |
| `GET /api/products/{productId}/variants` | Public | Product ID | `200 ProductVariant[]` |
| `GET /api/products/{productId}/variants/{variantId}` | Public | Product and variant IDs | `200 ProductVariant` |
| `POST /api/products/{productId}/variants` | Admin | JSON `ProductVariantRequest` | `201 ProductVariant` |
| `PUT /api/products/{productId}/variants/{variantId}` | Admin | JSON `ProductVariantRequest` | `200 ProductVariant` |
| `DELETE /api/products/{productId}/variants/{variantId}` | Admin | IDs | `204`, empty body |
| `GET /api/products/{productId}/attribute-values` | Public | Product ID | `200 ProductAttributeValue[]` |
| `GET /api/products/{productId}/attribute-values/{valueId}` | Public | IDs | `200 ProductAttributeValue` |
| `POST /api/products/{productId}/attribute-values` | Admin | JSON `ProductAttributeValueRequest` | `201 ProductAttributeValue` |
| `PUT /api/products/{productId}/attribute-values/{valueId}` | Admin | JSON `ProductAttributeValueRequest` | `200 ProductAttributeValue` |
| `DELETE /api/products/{productId}/attribute-values/{valueId}` | Admin | IDs | `204`, empty body |
| `GET /api/products/{productId}/images` | Public | Product ID | `200 ProductImage[]` |
| `POST /api/products/{productId}/images` | Admin | Multipart `file` | `201 ImageUploadResponse` |
| `POST /api/products/{productId}/images/bulk` | Admin | Multipart repeated `files` parts | `201 BulkImageUploadResponse` |
| `POST /api/products/{productId}/images/variant/{variantId}` | Admin | Multipart `file` | `201 ImageUploadResponse` |
| `POST /api/products/{productId}/images/variant/{variantId}/bulk` | Admin | Multipart repeated `files` parts | `201 BulkImageUploadResponse` |
| `PUT /api/products/{productId}/images/{imageId}` | Admin | Multipart `file` (replaces file for the existing image record) | `200 ImageUploadResponse` |
| `DELETE /api/products/{productId}/images/{imageId}` | Admin | IDs | `204`, empty body |
| `GET /api/attributes?categoryId={id}` | Public | Optional category filter | `200 Attribute[]` |
| `GET /api/attributes/{id}` | Public | ID | `200 Attribute` |
| `POST /api/attributes` | Admin | JSON `AttributeRequest` | `201 Attribute` |
| `PUT /api/attributes/{id}` | Admin | JSON `AttributeRequest` | `200 Attribute` |
| `DELETE /api/attributes/{id}` | Admin | ID | `204`, empty body |
| `GET /api/attributes/{attributeId}/options` | Public | Attribute ID | `200 AttributeOption[]` |
| `GET /api/attributes/{attributeId}/options/{optionId}` | Public | IDs | `200 AttributeOption` |
| `POST /api/attributes/{attributeId}/options` | Admin | JSON `{ "value": "…" }` | `201 AttributeOption` |
| `PUT /api/attributes/{attributeId}/options/{optionId}` | Admin | JSON `{ "value": "…" }` | `200 AttributeOption` |
| `DELETE /api/attributes/{attributeId}/options/{optionId}` | Admin | IDs | `204`, empty body |

Product list query notes: supported `sortBy` values are `createdAt`, `name`, `basePrice`, `avgRating`, `reviewCount`; `direction` is `ASC` or `DESC`. Although the handler declares `isActive`, it currently passes `true` unconditionally to the service, so this query parameter does not currently change the result.

Category multipart example: the `request` part must have content type `application/json` and contain `CategoryRequest`; the optional image must be sent as `file`.

## Cart, wishlist, and addresses

These customer-scoped routes require an authenticated JWT. The server derives the owner from the token; do not send a user ID for cart/wishlist operations.

### Cart

| Method and path | Request | Success |
|---|---|---|
| `GET /api/me/cart` | — | `200 Cart` |
| `POST /api/me/cart/items` | `{ "productVariantId": 42, "quantity": 2 }` | `201 Cart` |
| `PUT /api/me/cart/items/{itemId}` | `{ "quantity": 3 }` | `200 Cart` |
| `DELETE /api/me/cart/items/{itemId}` | — | `200 Cart` after removal |
| `DELETE /api/me/cart` | — | `204`, empty body |

`Cart`: `{ id, userId, items: CartItem[], totalItemCount, totalPrice }`. `totalItemCount` sums quantities. Each `CartItem` includes `{ id, productVariantId, sku, variantLabel, productId, productName, primaryImageUrl, originalPrice, unitPrice, quantity, lineTotal, availableStock, stockInsufficient, addedAt }`.

### Wishlist

| Method and path | Request | Success |
|---|---|---|
| `GET /api/me/wishlist` | — | `200 Wishlist[]` |
| `POST /api/me/wishlist` | `{ "productId": 42 }` | `201 Wishlist` |
| `DELETE /api/me/wishlist/{id}` | Wishlist row ID | `204`, empty body |

`Wishlist`: `{ id, userId, productId, productName, productSlug, primaryImageUrl, createdAt }`.

### Addresses

| Method and path | Access | Request | Success |
|---|---|---|---|
| `GET /api/addresses/me` | Customer | — | `200 Address[]` |
| `GET /api/addresses/me/default` | Customer | — | `200 Address` |
| `GET /api/addresses/{id}` | Customer/admin (ownership checked) | ID | `200 Address` |
| `POST /api/addresses` | Customer | JSON `AddressRequest` | `201 Address` |
| `PUT /api/addresses/{id}` | Customer | JSON `AddressRequest` | `200 Address` |
| `PUT /api/addresses/{id}/default` | Customer | No body | `200 Address` |
| `DELETE /api/addresses/{id}` | Customer | ID | `204`, empty body |
| `GET /api/addresses/user/{userId}` | Admin | User ID | `200 Address[]` |

`AddressRequest`: `{ fullName, phone, line1, line2?, city, state, postalCode, isDefault?, userId? }`. `phone` must be exactly 10 digits; `postalCode` must be 5–6 digits. The backend assigns the current customer as owner; clients should omit `userId`.

`Address`: `{ id, fullName, phone, line1, line2, city, state, postalCode, isDefault, createdAt, userId }`.

## Orders, payments, and coupons

| Method and path | Access | Request | Success |
|---|---|---|---|
| `POST /api/orders/checkout` | Customer | Query parameters `shippingAddressId` (required), `billingAddressId?`, `couponCode?`; no body | `201 Order` created from current cart |
| `POST /api/orders/buy-now` | Customer | JSON `OrderCreateRequest` | `201 Order` |
| `GET /api/orders/me?page=0&size=10` | Customer | Optional Spring paging/sort query | `200 Page<Order>` |
| `GET /api/orders/{id}` | Customer | Order ID | `200 Order` (must belong to caller) |
| `POST /api/orders/{id}/cancel` | Customer | Order ID; no body | `200 Order` after cancellation |
| `POST /api/payments/orders` | Authenticated customer | `{ "orderId": 123 }` | `200 PaymentOrder` for Razorpay checkout |
| `POST /api/payments/verify` | Authenticated customer | JSON `VerifyPaymentRequest` | `200`, empty body |
| `POST /api/payments/webhook` | Public provider callback | Raw Razorpay JSON body; header `X-Razorpay-Signature` | `200 { "message": "Webhook processed successfully" }` |
| `GET /api/coupons?page=0&size=20` | Authenticated customer | Spring paging/sort query | `200 Page<Coupon>` |
| `POST /api/coupons/validate` | Authenticated customer | `{ "code": "SAVE10", "orderSubtotal": 1000.00 }` | `200 CouponValidation` (validity and discount result) |

`OrderCreateRequest`: `{ shippingAddressId, billingAddressId?, couponCode?, items }`; each item is `{ productVariantId, quantity }` and at least one item is required.

`Order`: `{ id, orderNumber, userId, customerName, customerEmail, status, paymentStatus, subtotal, discount, shippingFee, totalAmount, shippingAddress, billingAddress, items, createdAt }`. Each item is `{ id, productId, productVariantId, productNameSnapshot, variantLabelSnapshot, quantity, unitPrice, lineTotal }`. Status values come from the backend order enums.

`PaymentOrder`: `{ paymentId, orderId, orderNumber, razorpayOrderId, razorpayKeyId, amount, currency }`. Use `razorpayKeyId`, `razorpayOrderId`, and `amount` to initialize the provider checkout.

`VerifyPaymentRequest`: `{ razorpayPaymentId, razorpayOrderId, razorpaySignature }`.

`CouponValidation`: `{ valid, code, discountAmount, message }`. `DiscountType` is `PERCENTAGE` or `FLAT`.
`Coupon`: `{ id, code, description, discountType, discountValue, minOrderValue, maxUses, timesUsed, validFrom, validUntil, isActive, isValid }`.

## Reviews and review media

| Method and path | Access | Request | Success |
|---|---|---|---|
| `GET /api/products/{productId}/reviews` | Public | Product ID | `200 Review[]` |
| `GET /api/products/{productId}/reviews/eligibility` | Authenticated | Product ID | `200 { "eligible": true, "hasReviewed": false }` |
| `POST /api/products/{productId}/reviews` | Authenticated | JSON `{ rating, title?, comment?, reviewImageId? }` | `201 Review` |
| `PUT /api/reviews/{id}` | Authenticated (owner or admin) | JSON `{ rating, title?, comment?, reviewImageId?, isVerifiedPurchase? }` | `200 Review` |
| `DELETE /api/reviews/{id}` | Authenticated (owner or admin) | Review ID | `204`, empty body |
| `POST /api/review-images` | Authenticated | Multipart `productId` and `file` | `201 ReviewImage` |
| `GET /api/review-images/{id}` | Public | ID | `200 ReviewImage` |
| `GET /api/review-images` | Admin | — | `200 ReviewImage[]` |
| `DELETE /api/review-images/{id}` | Admin (default API authorization) | ID | `204`, empty body |
| `POST /api/reviews/{reviewId}/media` | Authenticated (owner or admin) | Multipart optional repeated `images` parts and optional `video` part | `201 ReviewMedia[]` |
| `DELETE /api/reviews/media/{mediaId}` | Authenticated (owner or admin) | Media ID | `204`, empty body |

Ratings are integers 1–5. `Review` is `{ id, productId, productName, userId, userName, rating, title, comment, isVerifiedPurchase, reviewImageId, reviewImageUrl, media, createdAt, updatedAt }`. The legacy single-image fields remain alongside `media` for compatibility. `ReviewImage` is `{ id, imageUrl }`; `ReviewMedia` is `{ id, mediaType, mediaUrl, thumbnailUrl, sortOrder }`.

Typical flow for a single legacy image: upload it using `POST /api/review-images`, then pass the returned `id` as `reviewImageId` when creating/updating the review. For multiple images/video, create the review then post media to `/api/reviews/{reviewId}/media`.

## User profile and admin users

| Method and path | Access | Request | Success |
|---|---|---|---|
| `GET /api/users/me` | Authenticated | — | `200 User` |
| `PUT /api/users/me` | Authenticated | `{ name, email, phoneNumber? }` | `200 User` |
| `GET /api/users` | Admin | — | `200 User[]` |
| `GET /api/users/{id}` | Admin | ID | `200 User` |
| `PUT /api/users/{id}` | Admin | User admin update payload | `200 User` |
| `DELETE /api/users/{id}` | Admin | ID | `204`, empty body |

`User`: `{ id, name, email, phoneNumber, role, isActive, createdAt, updatedAt }`. Password hashes are never returned. Self-update accepts `{ name, email, phoneNumber? }` and intentionally does not accept `role` or `isActive`. Admin update accepts `{ name, email, phoneNumber?, role, isActive }`.

## Banners and legal documents

| Method and path | Access | Request | Success |
|---|---|---|---|
| `GET /api/app/banners` | Public | — | `200 Banner[]`; response is cacheable for 60 seconds. Only active banners within their schedule are returned. |
| `GET /api/legal` | Public | — | `200 LegalDocument[]` containing published documents |
| `GET /api/legal/{slug}` | Public | Slug | `200 LegalDocument` |
| `GET /api/admin/legal` | Admin | — | `200 LegalDocumentAdmin[]` |
| `POST /api/admin/legal` | Admin | JSON `LegalDocumentCreateRequest` | `201 LegalDocumentAdmin` |
| `GET /api/admin/legal/{slug}` | Admin | Slug | `200 LegalDocumentAdmin` |
| `PUT /api/admin/legal/{slug}` | Admin | JSON `LegalDocumentSaveRequest` | `200 LegalDocumentAdmin` (saves a draft) |
| `POST /api/admin/legal/{slug}/publish` | Admin | No body | `200 LegalDocumentAdmin` |
| `POST /api/admin/legal/{slug}/unpublish` | Admin | No body | `200 LegalDocumentAdmin` |
| `GET /api/admin/legal/{slug}/versions` | Admin | Slug | `200 LegalDocumentVersion[]` |
| `POST /api/admin/legal/{slug}/versions/{version}/restore` | Admin | Slug and integer version | `200 LegalDocumentAdmin` |

`Banner`: `{ id, name, title, subtitle, mediaType, mediaUrl, mobileMediaUrl, ctaText, actionType, actionTarget, displayOrder }`.

`LegalDocument`: `{ documentKey, title, slug, contentHtml, version, effectiveDate, publishedAt }`. Admin document also returns `{ id, status, currentVersion, publishedVersion, updatedAt }` in addition to public fields. Create request: `{ documentKey, title, slug, contentHtml, changeSummary?, effectiveDate? }`; save request: `{ title, slug, contentHtml, changeSummary?, effectiveDate? }`. Version entries: `{ versionNumber, changeSummary, createdBy, createdAt, published }`.

## XML sitemaps

These public routes return `application/xml; charset=UTF-8` rather than JSON and are intended for crawlers:

- `GET /sitemap.xml`
- `GET /sitemap-pages.xml`
- `GET /sitemap-collections.xml`
- `GET /sitemap-products.xml`

## Shared response models

The catalog DTO shapes referenced above:

- `Category`: `{ id, name, slug, description, imageUrl, sortOrder, isActive, parentId, parentName, createdAt, updatedAt }`. Request fields: `{ name, slug, description?, sortOrder?, isActive?, parentId? }`.
- `Product`: `{ id, name, slug, shortDescription, description, basePrice, discountedPrice, avgRating, reviewCount, isActive, categoryId, categoryName, categoryIds, categoryNames, primaryImageUrl, variantCount, createdAt, updatedAt }`. Request fields: `{ name, slug, shortDescription?, description?, basePrice, discountedPrice?, isActive?, categoryId?, categoryIds? }`; select a category using `categoryId` or the newer `categoryIds` list.
- `ProductVariant`: `{ id, productId, variantLabel, size, colour, price, discountedPrice, stockQuantity, sku, isDefault, isActive }`. Request fields are the same except `id` and `productId`.
- `ProductAttributeValue`: `{ id, productId, attributeId, attributeName, inputType, attributeOptionsId, attributeOptionValue, valueText }`. Request: `{ attributeId, attributeOptionsId?, valueText? }`; select an option for `SELECT`, otherwise provide `valueText` as appropriate.
- `ProductImage`: `{ id, productId, variantId, variantLabel, imageUrl, altText, sortOrder, isPrimary }`.
- `Attribute`: `{ id, name, unit, inputType, sortOrder, categoryId, categoryName, optionCount }`. Request: `{ name, unit?, inputType, sortOrder?, categoryId }`. `inputType` values: `TEXT`, `NUMBER`, `BOOLEAN`, `SELECT`, `MULTI_SELECT`.
- `AttributeOption`: `{ id, value, attributeId, attributeName }`.
- `ImageUploadResponse`: `{ publicId, imageUrl, message }`. `BulkImageUploadResponse`: `{ successCount, failureCount, results }`; each result is `{ fileName, success, imageUrl, publicId, errorMessage }`.

## Errors

Most handled API errors use this JSON structure:

```json
{
  "timestamp": "2026-12-19T10:30:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "path": "/api/example",
  "fieldErrors": {
    "name": "Name is required"
  }
}
```

`fieldErrors` is present for bean validation failures and omitted otherwise. Common statuses include `400` malformed/invalid input, `401` missing or invalid authentication, `403` insufficient role/ownership, `404` missing resource, `409` business-rule or duplicate conflict, `413`/`400` oversized uploads (mapped by the application to `400`), and `500` unexpected errors. The exact error message depends on the failing service rule.

## Frontend integration notes

- Keep access tokens in the app's chosen secure storage and add `Authorization: Bearer <token>` to protected requests. On `401`, attempt `/api/auth/refresh` using the refresh token, then retry once or return the user to sign-in if refresh fails.
- Use multipart requests for image uploads; do not JSON-encode file bytes. Bulk uploads use repeated fields with the same name (`files` or `images`).
- For checkout from the cart, send address and coupon values as query parameters to `/api/orders/checkout`; for buy-now, send the selected variants and quantities in the JSON body to `/api/orders/buy-now`.
- Treat server-calculated prices, stock, order totals, coupon discount, and payment status as authoritative.
- The `/admin/**` paths are a server-rendered Thymeleaf/session application, not the frontend JSON API. The exception is `/api/admin/legal/**`, which is a JSON API.

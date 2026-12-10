# API documentation

Base URL: same origin as the Nuxt app (`/api/...`).  
Success envelope: `{ data, meta? }`. Errors: H3 error with `statusCode` + message.

Auth: session cookie from `POST /api/auth/login` or `register`. Admin routes require permission keys, not merely `role === 'admin'`.

## Auth

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | Create customer account |
| POST | `/api/auth/login` | Public | Establish session |
| POST | `/api/auth/logout` | Session | Clear session |
| GET | `/api/auth/me` | Session | Current user |

## Catalog

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| GET | `/api/products` | Public | List/filter/sort/paginate |
| GET | `/api/products/:slug` | Public | Product detail |
| GET | `/api/products/related/:slug` | Public | Related products |
| GET | `/api/products/:id/review-stats` | Public | Rating distribution |
| GET | `/api/categories` | Public | Category tree/list |
| GET | `/api/categories/:slug` | Public | Category detail |
| GET | `/api/search/suggest` | Public | Debounced product + category suggestions |
| GET | `/api/testimonials` | Public | Home testimonials |

## Cart / wishlist / coupons

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| GET | `/api/cart` | Customer | Current cart |
| POST | `/api/cart/items` | Customer | Add line |
| PUT | `/api/cart/items/:id` | Customer | Update quantity |
| DELETE | `/api/cart/items/:id` | Customer | Remove line |
| GET | `/api/wishlist` | Customer | List |
| POST | `/api/wishlist` | Customer | Add product |
| DELETE | `/api/wishlist/:id` | Customer | Remove |
| POST | `/api/wishlist/:id/move-to-cart` | Customer | Move item to cart |
| POST | `/api/coupons/validate` | Customer | Validate code vs subtotal |

## Addresses / orders / checkout

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| GET/POST | `/api/addresses` | Customer | List / create |
| PUT/DELETE | `/api/addresses/:id` | Customer | Update / delete |
| GET | `/api/orders` | Customer | Order history |
| GET | `/api/orders/:id` | Customer | Order detail |
| POST | `/api/orders` | Customer | Checkout (transactional) |

Checkout body (Zod): `addressId` **or** `shippingAddress`, `shippingMethod` (`standard`\|`express`), `paymentMethod` (`simulated_card`\|`simulated_cod`), optional `couponCode`, `notes`, `idempotencyKey`.

## Reviews

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| GET | `/api/reviews` | Public/filter | List (product filters, sort) |
| POST | `/api/reviews` | Customer | Create (verified purchase required) |
| PUT/DELETE | `/api/reviews/:id` | Owner | Update / delete own |
| POST | `/api/reviews/:id/comments` | Customer | Comment on review |
| POST | `/api/reviews/:id/report` | Customer | Report review |

## Newsletter

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| POST | `/api/newsletter` | Public | Subscribe email |

## Admin

All require session + permission.

| Method | Path | Permission (concept) | Description |
| --- | --- | --- | --- |
| GET | `/api/admin/stats/overview` | analytics | KPIs + chart series |
| GET/POST | `/api/admin/products` | products.manage | List / create |
| PUT/DELETE | `/api/admin/products/:id` | products.manage | Update / delete |
| GET/POST | `/api/admin/categories` | categories.manage | List / create |
| PUT/DELETE | `/api/admin/categories/:id` | categories.manage | Update / delete |
| GET | `/api/admin/inventory` | inventory.manage | Stock rows |
| PUT | `/api/admin/inventory/:id/adjust` | inventory.manage | Adjust + movement |
| GET | `/api/admin/orders` | orders.manage | All orders |
| PUT | `/api/admin/orders/:id/status` | orders.manage | Status transition |
| GET | `/api/admin/customers` | customers.view | Customers |
| GET | `/api/admin/coupons` + POST/PUT/DELETE | coupons.manage | Coupon CRUD |
| GET | `/api/admin/comments` + moderate | reviews.moderate | Comment moderation |
| PUT | `/api/admin/reviews/:id/moderate` | reviews.moderate | Approve/reject/remove |
| GET/PUT | `/api/admin/review-reports` | reviews.moderate | Reported reviews |

Exact permission string constants live in `server/constants/permissions.ts`.

## SEO routes (not under `/api`)

| Path | Description |
| --- | --- |
| `/robots.txt` | Crawl rules + sitemap link |
| `/sitemap.xml` | Home, shop, search, categories, products (EN + AR) |

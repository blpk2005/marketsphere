# MarketSphere Engineering Notes

This document summarizes the key architectural choices, data models, security controls, concurrency safeguards, and analytics design implemented in MarketSphere.

## 1. Architecture & Key Engineering Choices

- **Modular Monolith Monorepo:** Separate `apps/client` (React 19 + Vite + TanStack Query + Tailwind CSS v4) and `apps/server` (Express + Mongoose) workspaces allow independent unit testing while still supporting single-origin production serving on Render (where Express serves `apps/client/dist` alongside `/api/*`).
- **MongoDB ACID Transactions + Conditional Atomic Updates:** Critical stock mutations (`checkout`, `adjustSellerInventory`, `updateSellerOrderItemStatus`, `changeSellerPlan`) run inside Mongoose transactions AND use conditional atomic updates (`variants.$elemMatch` stock checks) so concurrent checkouts on the last unit never drive stock negative.
- **Role & Tenant Isolation:** Multi-seller orders are stored as one unified `Order` document for the buyer, while seller order views (`sanitizeOrderForSeller`) strip other sellers' line items, marketplace totals, and `idempotencyKey`.

## 2. Core Data Models (`apps/server/src/modules`)

| Model | Purpose & Key Fields |
| :--- | :--- |
| **User** | Buyer, Seller, and Admin accounts (`name`, `email`, `password` bcrypt-hashed, `role`, `isActive`, hashed `passwordResetToken` + `passwordResetExpires`). Admins are blocked from self-service password resets. |
| **Seller** | Approved/pending/rejected/suspended store identity (`user`, `storeName`, `slug`, `logo`, `status`, `plan` reference). |
| **SellerPlan & Subscription** | Freemium tiers (`Free`, `Pro`, `Business`) defining `limits.maxProducts`, `limits.maxImagesPerProduct`, and `features.analytics` / `prioritySupport`, tracked over time via `Subscription` records. |
| **Category** | Hierarchical/approval-aware categories (`name`, `slug`, `image`, `isActive`, `approvalStatus`). Sellers can propose custom categories alongside pending listings. |
| **Product** | Multi-image, multi-variant listings (`seller`, `category`, `categories[]`, `status`, `variants[{ sku, price, stock, attributes, isActive }]`, `totalViews`). Enforces SKU uniqueness and server-side plan limits. |
| **Cart & Wishlist** | Persistent per-buyer shopping cart (`product`, `variantId`, `quantity`) and wishlist references. |
| **Order** | Multi-seller checkout snapshot (`orderNumber`, `buyer`, `items[{ product, seller, variantId, unitPrice, lineTotal, fulfillmentStatus }]`, `paymentMethod`, `paymentStatus`, `orderStatus`, `(buyer, idempotencyKey)` unique index). |
| **InventoryHistory** | Immutable stock ledger logging `initial_stock`, `restock`, `sale`, `cancellation`, `return`, and `manual_adjustment` with `previousStock`, `changedQuantity`, `newStock`, `reference`, `note`, and `performedBy`. |
| **AnalyticsEvent** | Conversion-funnel ledger (`eventType`, `product`, `seller`, `user`, `sessionId`, `category`, `searchQuery`, `metadata`, unique `idempotencyKey`, `occurredAt`). |

## 3. Authentication, Security & Plan Gating

- **Cookie Sessions:** JWTs are signed with HS256 and stored in `HttpOnly`, `SameSite`, and production-`Secure` cookies (`marketsphere_token`). Zero sensitive tokens are written to `localStorage`.
- **CSRF Protection:** State-changing requests pass `csrfOriginGuard` (`apps/server/src/middleware/csrf.middleware.js`), validating `Origin` / `Referer` allowlists (`CLIENT_URL` + `RENDER_EXTERNAL_URL`) and `Sec-Fetch-Site` headers.
- **Server-Side Rule Enforcement:**
  - Prices, stock, and order totals are always computed server-side from database records — client payloads are never trusted.
  - `product.service.js` enforces `plan.limits.maxProducts` (across non-archived products, including un-archiving) and `plan.limits.maxImagesPerProduct`.
  - `requirePlanFeature("analytics")` in `seller.middleware.js` enforces `plan.features.analytics` at the API boundary (`GET /api/seller/analytics`), returning HTTP `403` for Free-tier accounts.
  - `changeSellerPlan` validates downgrades so active non-archived product counts never violate the target plan's `maxProducts` cap.

## 4. Analytics Capture, Deduplication, Storage & Reporting

### Capture
- **Discovery Events:**
  - `product_impression`: Emitted by `ProductCard.jsx` via `IntersectionObserver` (`25%` visibility threshold) with session-scoped `idempotencyKey = "impression:<sessionId>:<productId>"`.
  - `product_view`: Emitted by `ProductDetailPage.jsx` with session-scoped `idempotencyKey = "view:<sessionId>:<productId>"`, incrementing `Product.totalViews` only when newly recorded.
  - `product_click`, `search`, `category_view`, `filter_applied`: Emitted cleanly from storefront navigation, search bar, category selection, and sort/price filter forms.
- **Intent Events:** `wishlist_add`, `cart_add`, `cart_remove`, and `checkout_started`.
- **Outcome Events:**
  - `purchase`: Emitted server-side inside the `Order` checkout MongoDB transaction (`idempotencyKey = "purchase:<orderId>:<variantId>"`) per purchased variant.
  - `cancellation`: Emitted server-side inside `updateSellerOrderItemStatus` when a seller cancels an order item (`idempotencyKey = "cancellation:<orderId>:<itemId>"`).

### Deduplication & Integrity
- `AnalyticsEvent` defines a unique index on `idempotencyKey`. Duplicate HTTP retries or repeated page refreshes with the same session-scoped key hit MongoDB `E11000` and return HTTP `202` (`duplicate: true`) without incrementing view counters.
- `trackEvent` always resolves `seller` and `category` server-side from active `Product` records so clients cannot spoof seller IDs.
- `/api/analytics/events` is rate-limited (`120 req/min`) and validated by Zod (`trackEventSchema`), while client failures are non-blocking so shopping never breaks.

### Storage & Reporting
- Compound indexes `{ seller: 1, eventType: 1, occurredAt: -1 }` and `{ product: 1, eventType: 1, occurredAt: -1 }` accelerate per-seller and per-product date-window aggregations.
- Both `GET /api/seller/analytics` and `GET /api/admin/analytics` accept `?range=7d|30d|90d|all` or `?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD` (validated by `parseAnalyticsDateRange`), computing:
  - **Seller Dashboard:** Paid revenue, units sold, paid orders, impressions, views, CTR (`clicks / impressions`, falling back to views), add-to-cart rate (`cartAdds / views`), daily trend timeline, and per-product stock health.
  - **Admin Dashboard:** Platform KPIs, daily revenue & views trend, full buyer conversion funnel, Top Products leaderboard, and Seller Performance leaderboard.

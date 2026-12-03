# MarketSphere

MarketSphere is a full-stack multi-vendor e-commerce marketplace built as an npm-workspaces monorepo with a React + Vite frontend (`apps/client`) and a Node.js + Express + MongoDB Atlas modular monolith backend (`apps/server`).

- **Live Deployment:** https://marketsphere-28hs.onrender.com
- **Architecture & Engineering Notes:** [docs/engineering-notes.md](docs/engineering-notes.md)

## Architecture & Technology Stack

- **Monorepo:** npm workspaces (`apps/client`, `apps/server`)
- **Frontend (`apps/client`):** React 19, Vite, Tailwind CSS v4, React Router DOM, TanStack React Query, Axios (`withCredentials: true`), React Hook Form + Zod, Lucide React, Recharts, Sonner
- **Backend (`apps/server`):** Node.js (ESM), Express 4, MongoDB + Mongoose 8 (with transactions), JWT in HttpOnly cookies, bcryptjs, Zod, Helmet, CORS, `express-rate-limit`, Origin/Fetch-Metadata CSRF guard, Multer + Cloudinary image uploads, Nodemailer password reset

## Folder Structure

```text
marketsphere/
├── package.json                  # Workspace scripts (`dev`, `build`, `start`, `test`)
├── .gitignore
├── README.md
├── docs/
│   └── engineering-notes.md      # Data models, auth/CSRF, concurrency & analytics design
└── apps/
    ├── client/
    │   ├── .env.example
    │   ├── tests/                # Client API contract & utility unit tests
    │   ├── vite.config.js
    │   └── src/
    │       ├── app/              # App root, React Query & Auth providers, lazy router
    │       ├── components/       # UI design system, feedback, layout shells, route guards
    │       ├── context/          # Cookie-based AuthContext
    │       ├── features/         # auth, buyer, products, cart, wishlist, orders, seller, admin
    │       ├── hooks/
    │       ├── lib/              # Axios client, QueryClient, utilities
    │       └── services/         # Backend API service modules
    └── server/
        ├── .env.example
        ├── tests/                # Node test runner integration & security suites
        └── src/
            ├── app.js            # Express middleware, CSRF/CORS, routes, 404 & error handlers
            ├── server.js         # Env validation, DB boot, graceful shutdown
            ├── config/db.js
            ├── middleware/       # CSRF guard & normalized error middleware
            ├── services/         # SMTP password-reset email transport
            ├── utils/            # AppError & ObjectId validation
            ├── scripts/seed.js   # Idempotent database seed script
            └── modules/          # auth, users, categories, products, sellers, cart, wishlist,
                                  # orders, inventory, subscriptions, analytics, uploads, admin
```

## Installation & Environment Setup

1. **Install dependencies from the repository root:**

   ```bash
   npm install
   ```

2. **Configure environment variables:**

   - Copy `apps/server/.env.example` to `apps/server/.env` and fill in your MongoDB replica-set/Atlas URI, strong `JWT_SECRET`, `CLIENT_URL`, `SEED_ADMIN_PASSWORD`, Cloudinary credentials, and optional SMTP credentials (for buyer/seller forgot-password emails):

     ```bash
     cp apps/server/.env.example apps/server/.env
     ```

   - Copy `apps/client/.env.example` to `apps/client/.env`:

     ```bash
     cp apps/client/.env.example apps/client/.env
     ```

   > **Important:** MongoDB transactions (`applyAsSeller`, `checkout`, `adjustSellerInventory`, `updateSellerOrderItemStatus`, `changeSellerPlan`, and admin moderation) require a MongoDB replica set or MongoDB Atlas cluster.

3. **Seed demo plans, categories, sellers, and products:**

   ```bash
   npm run seed --workspace=server
   ```

## Demo Walkthrough & Seeded Accounts

After running the seed script (`apps/server/src/scripts/seed.js`), the marketplace contains 3 freemium plans (`Free`, `Pro`, `Business`), 6 categories, 3 approved sellers, and 12 multi-image active products:

| Role | Email | Notes / Plan Tier |
| :--- | :--- | :--- |
| **Admin** | `admin@marketsphere.demo` | Password set via `SEED_ADMIN_PASSWORD` in `apps/server/.env` (default `AdminDemo123!` in local seed) |
| **Seller (Pro)** | `tech@marketsphere.demo` | **Tech Hub** · Pro plan (100 products, 8 images, Store Analytics unlocked) · Demo password in `seed.js`: `SellerDemo123!` |
| **Seller (Free)** | `fashion@marketsphere.demo` | **Urban Fashion** · Free plan (10 products, 5 images, Analytics gated until upgraded) · Demo password in `seed.js`: `SellerDemo123!` |
| **Seller (Business)** | `home@marketsphere.demo` | **Home Essentials** · Business plan (500 products, 10 images, Analytics + Priority Support) · Demo password in `seed.js`: `SellerDemo123!` |
| **Buyer** | Self-registered via `/register` | Register a fresh buyer account to browse, wishlist, cart, checkout, and track orders |

### Suggested Demo Flow
1. **Buyer Journey:** Browse `/products`, filter by category/price/search, inspect multi-image/variant product pages, add items from multiple sellers to cart, and complete checkout (Cash on Delivery on `/checkout` or `"simulated"` via API).
2. **Seller Freemium & Portal:** Log in as `fashion@marketsphere.demo` (Free plan) to observe Store Analytics gated server-side (`403`) and upgrade instantaneously to **Pro** at `/seller/subscription`, then explore `/seller/analytics` (date presets, CTR, per-product revenue/stock) and `/seller/inventory` (atomic restock/deduction + **Stock History** audit log).
3. **Admin Oversight:** Log in as admin to review pending sellers/products/categories, inspect `/admin/orders` (search/status/payment filters), and review `/admin/analytics` (date-filtered funnel, top products, seller performance, daily revenue).

## Development & Build Commands

Run from the repository root:

```bash
# Start both Vite client (http://localhost:5173) and Express API (http://localhost:5001)
npm run dev

# Start individually
npm run dev:client
npm run dev:server

# Production frontend build
npm run build

# Start production API server (serves built Vite SPA + /api)
npm start
```

## Main Features

- **Buyer Marketplace:** Home discovery, URL-synced product catalogue with keyword search, category/price filters, sorting & pagination, multi-variant product detail gallery, optimistic wishlist, multi-seller grouped cart, idempotent checkout (`Idempotency-Key`), order history, and buyer/seller password reset (`/forgot-password` & `/reset-password/:token`).
- **Seller Portal:** Buyer-to-seller onboarding & status workflow (`pending` / `approved` / `rejected` / `suspended`), store profile with Cloudinary logo upload, multi-variant product management preserving variant `_id`s and enforcing unique SKUs & subscription limits, atomic inventory adjustments + filterable **Stock History**, seller-isolated order fulfillment (`processing` → `shipped` → `delivered` or `cancelled` with automatic stock restoration & cancellation events), date-filtered **Store Analytics** (server-gated by plan feature), and self-serve **Plan Upgrades**.
- **Admin Console:** Date-filtered marketplace analytics with daily trend charts, top products, seller performance & full conversion funnel; platform-wide `/admin/orders` table with search and order/payment filters; seller application review, seller suspension/reactivation, customer & seller directory (`/admin/users`), product moderation with rejection reasons, and category approval.

## API Overview

All endpoints are served under `/api`:

- `GET /api/health`
- `/api/auth`: `POST /register`, `POST /login`, `POST /logout`, `GET /me`, `POST /forgot-password`, `POST /reset-password`
- `/api/categories`: `GET /`, `POST /`, `PATCH /:id`, `PATCH /:id/review`
- `/api/products`: `GET /`, `GET /slug/:slug`, `GET /:id`, `GET /my-products`, `POST /`, `PATCH /:id`, `PATCH /:id/status`, `DELETE /:id`
- `/api/sellers`: `GET /plans`, `POST /apply`, `GET /me`, `PATCH /me`
- `/api/seller`: `GET /dashboard`, `GET /analytics` (`?range=&startDate=&endDate=`, gated by `analytics` plan feature), `POST /plan`, `GET /orders`, `PATCH /orders/:orderId/items/:itemId/status`, `GET /inventory/history`, `POST /inventory/:productId/:variantId/adjust`
- `/api/cart`: `GET /`, `POST /items`, `PATCH /items/:itemId`, `DELETE /items/:itemId`, `DELETE /`
- `/api/wishlist`: `GET /`, `POST /:productId`, `DELETE /:productId`
- `/api/orders`: `POST /checkout`, `GET /my-orders`, `GET /:id`
- `/api/uploads`: `POST /products`, `POST /seller-logo`, `POST /categories`
- `/api/admin`: `GET /seller-applications`, `PATCH /seller-applications/:id`, `GET /sellers`, `PATCH /sellers/:id/status`, `GET /users`, `PATCH /users/:id/status`, `GET /pending-products`, `PATCH /products/:id/review`, `GET /orders`, `GET /analytics`
- `/api/analytics`: `POST /events`

## Testing & Verification

```bash
# Run backend unit, transaction, security, and API routing tests
npm test --workspace=server

# Run frontend API contract & utility tests
npm test --workspace=client

# Lint frontend
npm run lint --workspace=client

# Build frontend for production
npm run build --workspace=client
```

## Deployment Prerequisites

1. Set `NODE_ENV=production`, a strong random `JWT_SECRET`, `MONGO_URI`, Cloudinary credentials, and exact HTTPS `CLIENT_URL` origin(s) on the API host (Render/Vercel).
2. Serve client and API over HTTPS (or unified Render single-origin Express build) so `HttpOnly; Secure` cookies and `csrfOriginGuard` operate correctly.
3. Ensure `.env` files and local credential files (e.g., `passwords.txt`) are never committed to version control.

# MarketSphere

MarketSphere is a full-stack multi-vendor e-commerce marketplace built as an npm-workspaces monorepo with a React + Vite frontend (`apps/client`) and a Node.js + Express + MongoDB Atlas modular monolith backend (`apps/server`).

## Architecture & Technology Stack

- **Monorepo:** npm workspaces (`apps/client`, `apps/server`)
- **Frontend (`apps/client`):** React 19, Vite, Tailwind CSS v4, React Router DOM, TanStack React Query, Axios (`withCredentials: true`), React Hook Form + Zod, Lucide React, Recharts, Sonner
- **Backend (`apps/server`):** Node.js (ESM), Express 4, MongoDB + Mongoose 8 (with transactions), JWT in HttpOnly cookies, bcryptjs, Zod, Helmet, CORS, `express-rate-limit`, Origin/Fetch-Metadata CSRF guard

## Folder Structure

```text
marketsphere/
├── package.json                  # Workspace scripts (`dev`, `build`, `start`, `test`)
├── .gitignore
├── README.md
└── apps/
    ├── client/
    │   ├── .env.example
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
            ├── utils/            # AppError & ObjectId validation
            ├── scripts/seed.js   # Idempotent database seed script
            └── modules/          # auth, users, categories, products, sellers, cart, wishlist,
                                  # orders, inventory, subscriptions, analytics, admin
```

## Installation & Environment Setup

1. **Install dependencies from the repository root:**

   ```bash
   npm install
   ```

2. **Configure environment variables:**

   - Copy `apps/server/.env.example` to `apps/server/.env` and fill in your MongoDB replica-set/Atlas URI, strong `JWT_SECRET`, `CLIENT_URL`, and `SEED_ADMIN_PASSWORD`:

     ```bash
     cp apps/server/.env.example apps/server/.env
     ```

   - Copy `apps/client/.env.example` to `apps/client/.env`:

     ```bash
     cp apps/client/.env.example apps/client/.env
     ```

   > **Important:** MongoDB transactions (`applyAsSeller`, `checkout`, `adjustSellerInventory`, `updateSellerOrderItemStatus`, and admin user/seller moderation) require a MongoDB replica set or MongoDB Atlas cluster.

3. **Seed demo plans, categories, sellers, and products:**

   ```bash
   npm run seed --workspace=server
   ```

   - Admin account created by seed: `admin@marketsphere.demo` using `SEED_ADMIN_PASSWORD` from `apps/server/.env` (never hardcode production passwords).
   - Demo sellers created by seed: `tech@marketsphere.demo`, `fashion@marketsphere.demo`, `home@marketsphere.demo` (see `apps/server/src/scripts/seed.js` to customize demo credentials before running in non-local environments).
   - Buyers can self-register at `/register`.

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

# Start production API server
npm start
```

## Main Features

- **Buyer Marketplace:** Home discovery, URL-synced product catalogue with keyword search, category/price filters, sorting & pagination, multi-variant product detail gallery, optimistic wishlist, multi-seller grouped cart, idempotent checkout (`Idempotency-Key`, simulated payment), order history, and per-item fulfillment tracking.
- **Seller Portal:** Buyer-to-seller onboarding & status workflow (`pending` / `approved` / `rejected` / `suspended`, with re-application after rejection), store overview & engagement chart, multi-variant product creation & editing (preserving variant `_id`s and enforcing unique SKUs & subscription limits), atomic inventory adjustments, seller-isolated order fulfillment (`processing` → `shipped` → `delivered` or `cancelled` with automatic stock restoration), analytics, and store/plan view.
- **Admin Console:** Marketplace overview & event funnel, pending seller application review, seller suspension/reactivation, user activation/deactivation, product moderation with rejection reasons, and category management.

## API Overview

All endpoints are served under `/api`:

- `GET /api/health`
- `/api/auth`: `POST /register`, `POST /login`, `POST /logout`, `GET /me`
- `/api/categories`: `GET /`, `POST /`, `PATCH /:id`
- `/api/products`: `GET /`, `GET /slug/:slug`, `GET /:id`, `GET /my-products`, `POST /`, `PATCH /:id`, `PATCH /:id/status`, `DELETE /:id`
- `/api/sellers`: `POST /apply`, `GET /me`
- `/api/seller`: `GET /dashboard`, `GET /analytics`, `GET /orders`, `PATCH /orders/:orderId/items/:itemId/status`, `POST /inventory/:productId/:variantId/adjust`
- `/api/cart`: `GET /`, `POST /items`, `PATCH /items/:itemId`, `DELETE /items/:itemId`, `DELETE /`
- `/api/wishlist`: `GET /`, `POST /:productId`, `DELETE /:productId`
- `/api/orders`: `POST /checkout`, `GET /my-orders`, `GET /:id`
- `/api/admin`: `GET /seller-applications`, `PATCH /seller-applications/:id`, `GET /sellers`, `PATCH /sellers/:id/status`, `PATCH /users/:id/status`, `GET /pending-products`, `PATCH /products/:id/review`, `GET /analytics`
- `/api/analytics`: `POST /events`

## Testing & Verification

```bash
# Run backend unit, transaction, security, and API routing tests
npm test --workspace=server

# Lint frontend
npm run lint --workspace=client

# Build frontend for production
npm run build --workspace=client
```

## Deployment Prerequisites

1. Set `NODE_ENV=production`, a strong random `JWT_SECRET`, `MONGO_URI`, and exact HTTPS `CLIENT_URL` origin(s) on the API host.
2. Serve both client and API over HTTPS so `HttpOnly; Secure; SameSite=Lax` cookies and `csrfOriginGuard` operate correctly (or serve behind the same eTLD+1 / reverse proxy).
3. Ensure `.env` files and local credential notes are never committed to version control.

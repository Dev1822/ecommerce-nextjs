# NovaMart — Next.js Full-Stack E-commerce Web App

A full-stack e-commerce storefront and admin console built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **MongoDB & Mongoose**, **Auth.js (NextAuth)**, and **Zustand**.

## Features

### Storefront (User Side)
- **Catalog & Categories:** Browse products from `products.json` / MongoDB, filter by category/brand/search, sort by price, and view dynamic product details (`/products/[id]`, `/categories/[category]`).
- **Cart & Wishlist (Zustand + MongoDB Sync):** Persistent guest cart in `localStorage` (`persist` middleware), automatic merge into MongoDB on login (`/api/cart`), and `/wishlist`.
- **Checkout (Cash on Delivery):** Protected `/checkout` using React Hook Form + Zod; validates stock and calculates totals on the server, decreases stock, creates a `PENDING` order, and redirects to `/orders/[id]/success`.
- **Order Tracking & Actions:** View `/orders` (filtered by status) and `/orders/[id]` with a full status timeline, **Cancel Order** (`PENDING` / `CONFIRMED`), and **Request Return** (`DELIVERED` within 7 days).
- **Verified Buyer Reviews:** Customers with a `DELIVERED` order for a product can submit, edit, or delete their review, automatically updating product `rating` and `numReviews`.

### Admin Panel (`/admin`)
- **Dashboard:** Server-aggregated order statistics, **Revenue Ledger** (`Today`, `Yesterday`, `This Week`, `Last Week`, `Total`), recent orders, and low-stock alerts (`stock <= 5`).
- **Order Management (`/admin/orders`, `/admin/orders/[id]`):** Filter by status (defaults to `PENDING`), search by order number or customer email, and perform state-machine-validated status transitions with reasons and history.
- **Product Management (`/admin/products`):** Create (`/admin/products/new`), edit (`/admin/products/[id]/edit`), and soft-delete products (`isActive: false` when orders exist).
- **Users & Reviews (`/admin/users`, `/admin/reviews`):** View registered users and moderate reviews.

## Tech Stack
- **Framework:** Next.js App Router, TypeScript, Tailwind CSS
- **Database:** MongoDB with Mongoose
- **Authentication:** Auth.js (Credentials + Google OAuth) & `bcryptjs`
- **State & Forms:** Zustand (`persist`), React Hook Form, Zod

## Setup & Seeding

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure `.env.local` based on `.env.example`:
   - `NEXT_PUBLIC_STORE_NAME`
   - `MONGODB_URI`
   - `AUTH_SECRET`
   - `AUTH_GOOGLE_ID`
   - `AUTH_GOOGLE_SECRET`
3. Seed `products.json` and the test admin/customer accounts into MongoDB:
   ```bash
   npm run seed
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

### Test Accounts (Created by `npm run seed`)
- **Admin:** `admin@novamart.com` / `Admin123!`
- **Customer:** `user@novamart.com` / `User123!`

## Order Status Transition Table

| From | Allowed Next Statuses | Who |
| --- | --- | --- |
| `PENDING` | `CONFIRMED`, `REJECTED`, `CANCELLED` | Admin (`CONFIRMED`/`REJECTED`/`CANCELLED`), User (`CANCELLED`) |
| `CONFIRMED` | `SHIPPED`, `REJECTED`, `CANCELLED` | Admin (`SHIPPED`/`REJECTED`/`CANCELLED`), User (`CANCELLED`) |
| `SHIPPED` | `DELIVERED` | Admin |
| `DELIVERED` | `RETURN_REQUESTED` (within 7 days) | User |
| `RETURN_REQUESTED` | `RETURNED`, `RETURN_REJECTED` | Admin |
| `CANCELLED`, `REJECTED`, `RETURNED`, `RETURN_REJECTED` | *(Terminal)* | — |

Stock is decreased when an order is placed and restored when it transitions to `CANCELLED`, `REJECTED`, or `RETURNED`.

## Revenue Ledger Rules
- `DELIVERED` orders record a `SALE` `RevenueEntry` (`+order.total`).
- `RETURNED` orders record a `REFUND` `RevenueEntry` (`-order.total`).
- `PENDING`, `CONFIRMED`, `SHIPPED`, `CANCELLED`, and `REJECTED` orders do not count toward revenue.
- Dashboard revenue cards (`Today`, `Yesterday`, `This Week`, `Last Week`, `Total`) aggregate `RevenueEntry` documents by `createdAt`.

## State Management

- **Why Cart & Wishlist use Zustand:** Multiple Client Components (`Navbar`, product cards, product details, `/cart`, `/wishlist`) share and update the same cart and wishlist state.
- **Cart Persistence & DB Sync:** The cart uses Zustand's `persist` middleware (`localStorage`) for guest shopping. Upon login, `CartSyncManager` merges local guest items with the user's MongoDB `Cart` via `PUT /api/cart` (the DB cart is the source of truth while logged in). On logout, the local cart is cleared while the DB cart remains preserved.
- **Why modals & dropdowns stay in local state:** UI-only state such as confirmation toggles and form inputs belongs to individual components (`useState`).
- **Why Zustand's `create()` needs no Provider:** Module-level store subscriptions allow any Client Component to import `useCartStore` or `useWishlistStore` directly without a Context Provider wrapper.
- **Why backend-owned product data is not stored as truth in Zustand:** Products, stock, and orders are owned by MongoDB and fetched in Server Components / Route Handlers.

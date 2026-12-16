# Sree Soap Shop — Backend Implementation Plan (No Frontend)

## 1. Goal
Build a clean, production-structured REST API for a handmade soap shop — covering product catalog, persistent cart, orders, simulated online payments (gateway-ready), cash on delivery (COD), and admin operations — tested entirely through **Swagger UI**, **Postman**, and automated **Vitest + Supertest** suites.

---

## 2. Finalized Tech Stack

| Layer | Choice | Notes |
|---|---|---|
| **Runtime & Language** | Node.js 20/22 LTS + TypeScript | Strict mode enabled |
| **Web Framework** | Express | Minimal, classic middleware pattern |
| **Database** | PostgreSQL (Supabase free tier) | Direct cloud DB — no local Docker required |
| **ORM & Migrations** | Prisma ORM | Declarative schema, type-safe client, versioned SQL migrations |
| **Authentication** | Custom JWT (Access + Refresh tokens) + `argon2` (or `bcrypt`) | Full control over auth flow, refresh token rotation, easy Swagger/Postman testing |
| **Validation & API Docs** | Zod + `@asteasolutions/zod-to-openapi` + `swagger-ui-express` | Single source of truth for TS types, runtime validation, and OpenAPI 3.1 docs |
| **Image Storage** | Supabase Storage (`multer` memory upload -> Supabase bucket) | Reuses Supabase project (1 GB free tier), stores public URL in DB |
| **Payments** | Mock / Simulated Online Payment Provider + COD | Built behind a `PaymentProvider` interface for drop-in Razorpay/Stripe swap later |
| **Testing** | Vitest + Supertest + Postman Collection | Unit tests (mocked Prisma) + API integration tests + manual happy-path scripts |
| **Packaging** | Local dev first + `Dockerfile` included | Cloud hosting deferred until MVP is complete |

---

## 3. Actors & Roles

- **Guest** *(unauthenticated)*: Browse active products, view categories, filter/sort/search catalog.
- **Customer** (`CUSTOMER`): Register, login, refresh/logout, manage saved addresses, manage cart, place orders (COD or Online), cancel eligible orders, view own order history.
- **Admin** (`ADMIN`): Full CRUD for categories and products, upload/manage product images, adjust stock, view all orders, transition order statuses, view sales & low-stock dashboard summary.

---

## 4. Feature Scope

### Core MVP
1. **Catalog & Search**
   - Public product listing with pagination, category filter, price range filter, scent/skin-type filter, sorting, and keyword search
   - Product detail by `slug` (handmade soap attributes: `ingredients`, `scent`, `skinType`, `weightGrams`, `benefits`, images)
   - Public category listing
2. **Auth, User Profile & Saved Addresses**
   - Register, login, refresh token rotation, logout, get/update current user profile
   - CRUD for customer shipping addresses (with default address toggle)
   - Role-based access control (`CUSTOMER`, `ADMIN`)
3. **Persistent Shopping Cart**
   - One cart per customer, lazily created on first add
   - Add item, update quantity, remove item, clear cart, view cart with live pricing & stock validation
4. **Orders & Status Tracking**
   - Transactional checkout from cart using a saved address
   - Tax-inclusive product prices + flat shipping fee (free above a configurable threshold, e.g., ₹499)
   - Immutable snapshots of product name, unit price, and shipping address
   - Order lifecycle tracking & customer cancellation (before `SHIPPED`, restoring stock)
5. **Payments (Mock Online + COD)**
   - **COD**: Order placed immediately with `paymentStatus = PENDING`; marked `PAID` when Admin marks order `DELIVERED`
   - **Online (Simulated)**: Create mock provider order -> simulate checkout/payment confirmation or failure -> HMAC signature verification & simulated webhook endpoint -> clean `PaymentProvider` adapter for future Razorpay/Stripe integration
6. **Admin Management & Dashboard Summary**
   - CRUD products (soft-delete via `isActive`) and categories
   - Upload/delete product images to Supabase Storage
   - Dedicated stock adjustment endpoint
   - List/filter all orders & enforce valid status transitions
   - Dashboard summary: total orders, total revenue, orders by status, low-stock alerts, top-selling soaps

### Phase 2 (Post-MVP)
- Product variants (e.g., 100g / 200g / Pack of 3 with per-variant SKU, price, stock)
- Real payment gateway adapter swap (Razorpay or Stripe)
- Coupons & discount codes
- Product reviews & ratings
- Wishlist & Contact/Enquiry form
- Transactional email notifications (order confirmation, status updates)
- Cloud deployment + GitHub Actions CI/CD

---

## 5. Documentation Map

- [architecture.md](file:///n:/sree_soap/docs/architecture.md) — Layered architecture, folder structure, Express middleware pipeline, auth & refresh flow, Supabase Storage, PaymentProvider abstraction, error handling, and security checklist.
- [database-schema.md](file:///n:/sree_soap/docs/database-schema.md) — ER diagram, complete Prisma schema, indexing strategy, optimistic locking, and data integrity rules.
- [api-spec.md](file:///n:/sree_soap/docs/api-spec.md) — All REST endpoints, request/response envelopes, HTTP status codes, and step-by-step core workflows.
- [build-roadmap.md](file:///n:/sree_soap/docs/build-roadmap.md) — Step-by-step build phases, Supabase + Prisma setup guide, Vitest/Supertest testing plan, learning checklist, and Definition of Done.

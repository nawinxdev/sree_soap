# Build Roadmap, Testing Plan & Definition of Done

## 1. Step-by-Step Build Order

### Phase 1: Project Bootstrap & Tooling
- Initialize Node.js + TypeScript (`npm init`, `tsconfig.json`, `tsx` for dev, `tsup`/`tsc` for build, ESLint + Prettier).
- Install Express, `helmet`, `cors`, `zod`, `@asteasolutions/zod-to-openapi`, `swagger-ui-express`, `express-rate-limit`.
- Create `src/config/env.ts`, `src/app.ts`, `src/server.ts`, global error handler, and `GET /api/health`.
- Verify `/api/docs` (Swagger UI) loads cleanly.

### Phase 2: Supabase & Prisma Setup
- Create a free Supabase project; copy **Transaction Pooler** (`DATABASE_URL`) and **Direct Connection** (`DIRECT_URL`) into `.env`.
- Create `prisma/schema.prisma` (from [database-schema.md](file:///n:/sree_soap/docs/database-schema.md)).
- Run `npx prisma migrate dev --name init` and verify tables in Supabase Table Editor.
- Write `prisma/seed.ts` to seed 1 Admin user, 4 soap categories (e.g., Herbal, Moisturizing, Exfoliating, Luxury), and 10 sample handmade soaps.

### Phase 3: Auth, Users & Saved Addresses
- Implement `argon2`/`bcrypt` hashing and JWT access + refresh token utilities (`src/common/utils/`).
- Build `auth` module: register, login, refresh (with rotation + reuse detection), logout.
- Build `authenticate` and `authorize` middlewares.
- Build `users` module: profile get/update + saved addresses CRUD with default-address handling.

### Phase 4: Catalog (Categories & Products)
- Build public endpoints: `GET /api/categories`, `GET /api/products` (pagination, category/price/scent/skinType filters, sorting, keyword search), `GET /api/products/:slug`.
- Build admin endpoints: categories CRUD, products CRUD (soft delete), stock adjustment (`PATCH /api/admin/products/:id/stock`).

### Phase 5: Product Images (Supabase Storage)
- Create public bucket `product-images` in Supabase Storage.
- Configure `src/config/supabase.ts` and `multer` memory upload middleware (jpg/png/webp, max 2 MB).
- Implement `POST /api/admin/products/:id/images` and `DELETE /api/admin/products/:id/images/:imageId`.

### Phase 6: Shopping Cart
- Build `cart` module: get cart (with live subtotal & estimated shipping), add item, update quantity, remove item, clear cart.
- Validate active product status and available `stockQty` on every mutation.

### Phase 7: Orders & COD Flow
- Implement transactional checkout (`prisma.$transaction`) with optimistic locking (`product.version`) and shipping fee calculation.
- Implement customer order history, order detail (ownership check), and cancellation (before `SHIPPED`, restoring stock).
- Implement admin order listing and status transition state machine (`DELIVERED` auto-marks COD orders `PAID`).

### Phase 8: Simulated Online Payments
- Define `PaymentProvider` interface and `MockPaymentProvider` with real HMAC-SHA256 signing/verification.
- Build `/api/payments/create/:orderId`, `/api/payments/mock/simulate`, `/api/payments/verify`, and `/api/payments/webhook`.
- Handle failed payment rollback (cancel order + restore stock idempotently).

### Phase 9: Admin Dashboard Summary
- Implement `GET /api/admin/dashboard/summary` using Prisma `aggregate` / `groupBy` / raw SQL where cleanest:
  - Total orders count & breakdown by `orderStatus`
  - Total revenue (`paymentStatus = PAID`)
  - Low-stock products (`stockQty <= 5`, `isActive = true`)
  - Top 5 selling soaps by quantity & revenue

### Phase 10: Automated Tests, Postman & Docker
- Write Vitest unit tests for pricing/shipping rules, order state machine, and mock HMAC verification.
- Write Vitest + Supertest integration tests for key end-to-end flows.
- Export Postman collection (`postman/sree-soap-api.postman_collection.json`) with environment variables (`baseUrl`, `accessToken`, `refreshToken`).
- Add multi-stage `Dockerfile` and complete root `README.md` with local setup instructions.

---

## 2. Testing Plan

### Manual Verification (Swagger UI & Postman)
- **COD Happy Path**: Register -> Login -> Add Address -> List Products -> Add to Cart -> Place COD Order -> Admin Login -> `CONFIRMED` -> `PACKED` -> `SHIPPED` -> `DELIVERED` -> Verify `paymentStatus === PAID`.
- **Online Payment Happy Path**: Add to Cart -> Place `ONLINE` Order -> Create Payment -> Simulate `SUCCEED` -> Verify Signature -> Verify `paymentStatus === PAID` & `orderStatus === CONFIRMED`.
- **Online Payment Failure Path**: Place `ONLINE` Order -> Create Payment -> Simulate `FAIL` -> Trigger Webhook -> Verify order `CANCELLED` & stock restored.

### Edge Cases to Cover (Vitest + Supertest)
1. Adding/ordering quantity greater than `stockQty` -> `409 OutOfStockError`.
2. Empty cart checkout -> `400 BadRequestError`.
3. Customer A attempting to read/cancel Customer B's order -> `403` or `404`.
4. Invalid HMAC signature on `/api/payments/verify` or `/api/payments/webhook` -> `400 PaymentVerificationError`.
5. Cancelling an order after `SHIPPED` -> `409 InvalidOrderStateError`.
6. Two concurrent orders competing for the last bar of soap -> one succeeds (`201`), one fails cleanly (`409`) via optimistic locking (`version`).
7. Reusing a rotated/revoked refresh token -> `401` and revokes all user sessions.
8. Uploading a non-image or >2 MB file -> `400 ValidationError`.

---

## 3. Environment Variables (`.env.example`)

```env
NODE_ENV=development
PORT=4000

# Supabase PostgreSQL
DATABASE_URL="postgresql://postgres.<ref>:<password>@aws-0-<region>.pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.<ref>:<password>@aws-0-<region>.pooler.supabase.com:5432/postgres"

# Supabase Storage
SUPABASE_URL="https://<ref>.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"
SUPABASE_STORAGE_BUCKET="product-images"

# Auth JWT
JWT_ACCESS_SECRET="change-me-32-chars-min"
JWT_REFRESH_SECRET="change-me-32-chars-min-different"
JWT_ACCESS_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"

# Pricing & Shipping (INR)
FLAT_SHIPPING_FEE=60
FREE_SHIPPING_THRESHOLD=499

# Payments
PAYMENT_PROVIDER="MOCK"
PAYMENT_MOCK_SECRET="change-me-mock-hmac-secret"
```

---

## 4. Learning Checklist

- [ ] REST API design, status codes, and consistent error envelopes
- [ ] TypeScript + Express layered architecture (Controller -> Service -> Prisma)
- [ ] Zod validation + auto-generated OpenAPI / Swagger docs
- [ ] Prisma schema design, migrations, and seeding on Supabase
- [ ] JWT access + refresh token rotation & RBAC middleware
- [ ] Multipart uploads to Supabase Storage
- [ ] Database transactions & optimistic locking for inventory concurrency
- [ ] Strategy pattern for payment gateways & HMAC-SHA256 verification
- [ ] Automated testing with Vitest + Supertest
- [ ] Multi-stage Docker builds for Node.js + TypeScript

---

## 5. Definition of Done (MVP)

- [ ] All endpoints in [api-spec.md](file:///n:/sree_soap/docs/api-spec.md) work and are documented in `/api/docs`.
- [ ] Both COD and simulated Online payment flows pass happy-path and edge-case tests.
- [ ] Vitest unit & Supertest integration test suites pass.
- [ ] Admin can manage categories, products, images, stock, and orders via API without touching the database directly.
- [ ] No secrets committed to Git (`.env` ignored, `.env.example` up to date).
- [ ] Postman collection and root setup `README.md` included.

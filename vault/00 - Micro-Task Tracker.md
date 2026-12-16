---
title: Micro-Task Tracker
tags:
  - roadmap
  - sree-soap
  - checklist
---

# Micro-Task Tracker (Slow & Small Steps)

Back to [[00 - Home]] | Visual map: [[Architecture Map.canvas]]

> [!note] Pacing Rule
> We do **1 tiny micro-task at a time**: write the code -> verify it works -> add/update the Obsidian note & canvas -> explain briefly -> wait for your **"next"**.

---

## Phase 0: Vault & Planning
- [x] **Task 0.1**: Finalize stack, features, and modular docs in `docs/`
- [x] **Task 0.2**: Initialize Obsidian vault (`00 - Home.md`, `00 - Micro-Task Tracker.md`, `Architecture Map.canvas`)

## Phase 1: Project Bootstrap & Core Express Setup
- [x] **Task 1.1**: Initialize `package.json`, TypeScript (`tsconfig.json`), `.gitignore`, and `.env.example` — [[Task 1.1 - Project Bootstrap]]
- [x] **Task 1.2**: Create Zod-validated environment loader (`src/config/env.ts`) — [[Task 1.2 - Env Config Loader]]
- [x] **Task 1.3**: Create minimal Express app (`src/app.ts`), server entry (`src/server.ts`), and `GET /api/health` — [[Task 1.3 - Express App and Health Check]]
- [x] **Task 1.4**: Add custom `AppError` classes and global error-handling middleware (`error-handler.ts`) — [[Task 1.4 - Global Error Handling]]
- [x] **Task 1.5**: Add generic Zod request validation middleware (`validate.ts`) — [[Task 1.5 - Request Validation Middleware]]
- [x] **Task 1.6**: Wire up `@asteasolutions/zod-to-openapi` + Swagger UI at `/api/docs` — [[Task 1.6 - OpenAPI and Swagger UI]]

## Phase 2: Database (Supabase + Prisma)
- [x] **Task 2.1**: Initialize Prisma, connect Supabase (`DATABASE_URL` + `DIRECT_URL`), and create `src/config/prisma.ts` — [[Task 2.1 - Prisma and Supabase Connection]]
- [x] **Task 2.2**: Define `User`, `RefreshToken`, and `Address` models + generate client — [[Task 2.2 - Users Auth and Address Models]]
- [x] **Task 2.3**: Define `Category`, `Product`, and `ProductImage` models + generate client — [[Task 2.3 - Catalog Models]]
- [x] **Task 2.4**: Define `Cart`, `CartItem`, `Order`, `OrderItem`, and `Payment` models + generate client — [[Task 2.4 - Cart Order and Payment Models]]
- [x] **Task 2.5**: Write `prisma/seed.ts` (1 Admin, 4 categories, 10 handmade soaps) — [[Task 2.5 - Database Seeding]] *(run `npx prisma migrate dev --name init` & `npm run prisma:seed` once Supabase URLs are in `.env`)*

## Phase 3: Auth, Profile & Addresses
- [x] **Task 3.1**: Password hashing (`password.ts`) and JWT utilities (`jwt.ts`) — [[Task 3.1 - Password and JWT Utilities]]
- [x] **Task 3.2**: `POST /api/auth/register` and `POST /api/auth/login` — [[Task 3.2 - Register and Login]]
- [ ] **Task 3.3**: `POST /api/auth/refresh` (rotation + reuse detection) and `POST /api/auth/logout`
- [ ] **Task 3.4**: `authenticate` and `authorize('ADMIN')` middlewares + `GET/PATCH /api/users/me`
- [ ] **Task 3.5**: Customer saved addresses CRUD (`/api/users/me/addresses`)

## Phase 4: Catalog (Categories & Products)
- [ ] **Task 4.1**: Public & Admin Category endpoints (`/api/categories`, `/api/admin/categories`)
- [ ] **Task 4.2**: Admin Product CRUD & stock adjustment (`/api/admin/products`)
- [ ] **Task 4.3**: Public Product listing (pagination, filters, sort, search) & detail by slug

## Phase 5: Product Images (Supabase Storage)
- [ ] **Task 5.1**: Supabase client + `multer` upload middleware (type & 2 MB validation)
- [ ] **Task 5.2**: Upload & delete product image endpoints

## Phase 6: Shopping Cart
- [ ] **Task 6.1**: Cart service & endpoints (`GET /api/cart`, add/update/remove/clear with stock checks)

## Phase 7: Orders & COD
- [ ] **Task 7.1**: Pricing & shipping calculator + transactional COD checkout (`POST /api/orders`) with optimistic locking
- [ ] **Task 7.2**: Customer order list, detail (ownership check), and cancellation (stock restore)
- [ ] **Task 7.3**: Admin order list & status state-machine transitions (`DELIVERED` -> COD `PAID`)

## Phase 8: Simulated Online Payments
- [ ] **Task 8.1**: `PaymentProvider` interface + `MockPaymentProvider` (HMAC-SHA256)
- [ ] **Task 8.2**: Payment create, mock simulate, verify, and webhook endpoints (including failure stock rollback)

## Phase 9: Admin Dashboard Summary
- [ ] **Task 9.1**: `GET /api/admin/dashboard/summary` (revenue, order counts, low-stock, top soaps)

## Phase 10: Testing, Postman & Docker
- [ ] **Task 10.1**: Vitest unit tests (pricing, state machine, HMAC)
- [ ] **Task 10.2**: Supertest integration tests (happy paths + edge cases)
- [ ] **Task 10.3**: Export Postman collection, add `Dockerfile` and root `README.md`

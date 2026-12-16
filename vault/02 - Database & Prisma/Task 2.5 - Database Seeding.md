---
title: Task 2.5 - Database Seeding
date: 2026-12-16
tags:
  - database
  - prisma
  - seed
  - sree-soap
status: done
---

# Task 2.5 — Idempotent Database Seed (`prisma/seed.ts`)

Up: [[00 - Home]] | Previous: [[Task 2.4 - Cart Order and Payment Models]] | Tracker: [[00 - Micro-Task Tracker]]

---

## 1. What We Built
- Installed `bcryptjs` (pure-JS password hashing, zero C++ build friction on Windows/Node 26).
- Created `prisma/seed.ts` which populates:
  - **1 Admin user**: `admin@sreesoap.com` / `Admin@1234` (`Role.ADMIN`)
  - **4 Categories**: Herbal & Ayurvedic, Moisturizing & Creamy, Exfoliating & Detox, Floral & Luxury
  - **10 Handmade Soaps**: Complete with ingredients, scent, skin type, benefits, weight, INR prices, and stock quantities (including **Mysore Sandalwood & Saffron Bar** at `stockQty: 3` to exercise the Admin Dashboard low-stock alert!).
- Configured `"prisma": { "seed": "tsx prisma/seed.ts" }` and `"prisma:seed"` in `package.json`.

---

## 2. Key Concept: Idempotent Seeding (`upsert`)

> [!tip] Why `upsert` Instead of `create`?
> If a seed script uses `create()`, running it a second time crashes with a `Unique constraint failed` error on `email` or `slug`.
>
> Using **`prisma.*.upsert({ where, update, create })`** makes the script **idempotent** — you can safely run `npm run prisma:seed` as many times as you want without duplicates or errors.

---

## 3. Running Your First Migration & Seed Against Supabase

As soon as you paste `DATABASE_URL` and `DIRECT_URL` into `.env`, run these two commands once:

```bash
npx prisma migrate dev --name init
npm run prisma:seed
```

You can also inspect your live tables visually anytime with:
```bash
npm run prisma:studio
```

---

## 4. Connected Next Step
- **Phase 2 schema & seed code is complete!**
- Next: **Phase 3 / Task 3.1** — Password hashing (`src/common/utils/password.ts`) and JWT Access/Refresh token utilities (`src/common/utils/jwt.ts`).

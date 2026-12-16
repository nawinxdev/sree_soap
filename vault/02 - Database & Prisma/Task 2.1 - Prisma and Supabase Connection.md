---
title: Task 2.1 - Prisma and Supabase Connection
date: 2026-12-16
tags:
  - database
  - prisma
  - supabase
  - postgresql
  - sree-soap
status: done
---

# Task 2.1 — Prisma ORM & Supabase Connection Setup

Up: [[00 - Home]] | Previous: [[Task 1.6 - OpenAPI and Swagger UI]] | Tracker: [[00 - Micro-Task Tracker]]

---

## 1. What We Built
- Installed `prisma` (v6, dev CLI) and `@prisma/client` (v6, runtime query client).
- Created `prisma/schema.prisma` configured for PostgreSQL with both `DATABASE_URL` and `DIRECT_URL`.
- Created `src/config/prisma.ts` exporting a singleton `prisma` client.
- Added `prisma:generate`, `prisma:migrate`, and `prisma:studio` scripts to `package.json`.
- Updated `src/server.ts` so graceful shutdown (`Ctrl+C`) calls `await prisma.$disconnect()` cleanly.

---

## 2. Why Supabase Needs TWO URLs (`DATABASE_URL` vs `DIRECT_URL`)

```mermaid
flowchart LR
    A[Express App + PrismaClient] -->|DATABASE_URL port 6543 + pgbouncer=true| B[Supabase Transaction Pooler]
    C[Prisma Migrate CLI] -->|DIRECT_URL port 5432| D[Supabase Direct Postgres]
    B --> D
```

- **`DATABASE_URL` (Transaction Pooler, port `6543`)**: Your running Express API uses this. Supabase pools many short app connections efficiently.
- **`DIRECT_URL` (Direct Connection, port `5432`)**: `npx prisma migrate dev` uses this because database schema migrations (`CREATE TABLE`, advisory locks) require a direct session without PgBouncer pooling in the way.

---

## 3. Why the `globalThis` Singleton in `src/config/prisma.ts`?

> [!tip] Preventing Connection Exhaustion in Dev
> Every time you save a file, `tsx watch` reloads modules. If you simply wrote `export const prisma = new PrismaClient()`, hot-reloads could open dozens of DB connection pools until Supabase rejects new connections!
>
> Storing `prisma` on `globalThis` in development ensures **only one `PrismaClient` instance exists** across reloads.

---

## 4. Action Needed Before Task 2.2 (Connect Your Supabase Project)

1. Go to your **Supabase Dashboard** -> open (or create) your free project -> click **Connect** (top bar).
2. Copy the **Transaction pooler** URI -> paste into `.env` as `DATABASE_URL="..."` (make sure `?pgbouncer=true` is at the end, and replace `[YOUR-PASSWORD]` with your DB password).
3. Copy the **Direct connection** URI (or **Session pooler** URI if your network is IPv4-only!) -> paste into `.env` as `DIRECT_URL="..."`.
   > [!note] IPv4 Tip on Windows
   > Supabase's direct connection host (`db.<ref>.supabase.co:5432`) is IPv6-only on free tier. If `prisma migrate dev` says host unreachable, use the **Session Pooler** URI (`aws-0-<region>.pooler.supabase.com:5432`) for `DIRECT_URL` — it works over IPv4 and supports Prisma migrations!

---

## 5. Connected Next Step
- Next: **Task 2.2** — Define our first models (`User`, `RefreshToken`, `Address`) in `prisma/schema.prisma` and run our first migration (`npx prisma migrate dev`).

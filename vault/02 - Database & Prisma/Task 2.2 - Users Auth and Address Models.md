---
title: Task 2.2 - Users Auth and Address Models
date: 2026-12-16
tags:
  - database
  - prisma
  - schema
  - auth
  - sree-soap
status: done
---

# Task 2.2 — `User`, `RefreshToken`, and `Address` Models

Up: [[00 - Home]] | Previous: [[Task 2.1 - Prisma and Supabase Connection]] | Tracker: [[00 - Micro-Task Tracker]]

---

## 1. What We Built
Added our first three tables and the `Role` enum to `prisma/schema.prisma`, then ran `npx prisma generate` so `prisma.user`, `prisma.refreshToken`, and `prisma.address` have full TypeScript autocomplete.

```mermaid
erDiagram
    users ||--o{ refresh_tokens : "has many (onDelete: Cascade)"
    users ||--o{ addresses : "has many (onDelete: Cascade)"
```

---

## 2. Why Each Table & Column Exists

### `users` (`model User`)
- **`id` (`@default(uuid()) @db.Uuid`)**: Random UUID instead of `1, 2, 3` so URLs never leak how many customers you have.
- **`email` (`@unique`)**: Used for login. Also indexed (`@@index([email])`) for fast lookups.
- **`passwordHash` (`@map("password_hash")`)**: Stores the `argon2` hash — never a plaintext password.
- **`role` (`Role` enum: `CUSTOMER | ADMIN`)**: Defaults to `CUSTOMER` so public registration can never accidentally create an admin.

### `refresh_tokens` (`model RefreshToken`)
- **`tokenHash` (`@unique`)**: We store the **SHA-256 hash** of the refresh token (not the raw JWT), so even if a DB backup leaks, attackers cannot hijack active sessions.
- **`revokedAt`**: Stays `null` while active; set to a timestamp on logout or rotation. If someone reuses an already-revoked token, our auth service knows a token was stolen and revokes all sessions for that user!
- **`onDelete: Cascade`**: If a user is deleted, their tokens are automatically cleaned up.

### `addresses` (`model Address`)
- Stores saved customer shipping addresses (`fullName`, `phone`, `line1`, `line2`, `city`, `state`, `pincode`, `isDefault`).
- Later during checkout, we will **copy** the chosen address into `orders.addressSnapshot` (JSONB) so editing or deleting a saved address never rewrites past orders.

---

## 3. Prisma Naming Convention (`camelCase` vs `snake_case`)

> [!tip] Best of Both Worlds
> TypeScript loves `camelCase` (`passwordHash`, `createdAt`), while PostgreSQL convention is `snake_case` (`password_hash`, `created_at`).
>
> Prisma's `@map("column_name")` and `@@map("table_name")` let us write idiomatic TypeScript in code while keeping clean SQL tables in Supabase!

---

## 4. Migration Note
`DATABASE_URL` and `DIRECT_URL` are not yet set in `.env`, so we generated the Prisma Client types now. Once you paste your Supabase URLs into `.env`, run:
```bash
npx prisma migrate dev --name init_schema
```
(Or we can run one clean initial migration right after Task 2.4 once all tables are in `schema.prisma`!)

---

## 5. Connected Next Step
- Next: **Task 2.3** — Define `Category`, `Product` (with handmade soap attributes & `version` optimistic lock), and `ProductImage` models.

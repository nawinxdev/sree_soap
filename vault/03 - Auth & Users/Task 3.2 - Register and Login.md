---
title: Task 3.2 - Register and Login
date: 2026-12-16
tags:
  - auth
  - express
  - security
  - openapi
  - sree-soap
status: done
---

# Task 3.2 — Register & Login (Our First Full Feature Slice!)

Up: [[00 - Home]] | Previous: [[Task 3.1 - Password and JWT Utilities]] | Tracker: [[00 - Micro-Task Tracker]]

---

## 1. What We Built
Our first complete 4-file feature module inside `src/modules/auth/`:
- `auth.schema.ts` — Zod schemas (`registerSchema`, `loginSchema`, `safeUserSchema`, `authTokensSchema`) + OpenAPI path registration for Swagger UI.
- `auth.service.ts` — Business logic: `registerUser()`, `loginUser()`, `issueTokenPair()`, and `toSafeUser()`.
- `auth.controller.ts` — Thin HTTP handlers (`201 Created` for register, `200 OK` for login).
- `auth.routes.ts` — Wires `authRateLimiter` (max 20 attempts / 15 min) + `validate({ body })` + controllers.
- Mounted `app.use('/api/auth', authRouter)` in `src/app.ts` right before `buildOpenApiDocument()`.

---

## 2. Step-by-Step Request Flow (`POST /api/auth/register`)

```mermaid
flowchart LR
    A[POST /api/auth/register] --> B[authRateLimiter: max 20 / 15m]
    B --> C["validate({ body: registerSchema })"]
    C --> D[registerController]
    D --> E[registerUser service]
    E --> F[Check email unique -> hashPassword -> prisma.user.create]
    F --> G[issueTokenPair -> save SHA-256 refresh hash in DB]
    G --> H["201 Created: { data: { user, tokens } }"]
```

---

## 3. Security Details Built Right In

1. **`toSafeUser(user)`**: Explicitly picks only public fields (`id`, `name`, `email`, `phone`, `role`, `createdAt`) — `passwordHash` can **never** leak in an API response.
2. **Email Normalization**: `z.string().trim().toLowerCase().email()` prevents `"User@Mail.com"` and `"user@mail.com"` from creating two separate accounts.
3. **No User Enumeration on Login**:
   > [!warning] Same Error for Bad Email & Bad Password
   > Both "email not found" and "wrong password" return the exact same `401 Invalid email or password` so attackers cannot probe which emails have accounts.
4. **Hardcoded `role: 'CUSTOMER'`**: Public registration always creates a `CUSTOMER`, ignoring any extra `role` field (which Zod also strips!).
5. **Rate Limiting**: `authRateLimiter` slows down brute-force password guessing (and automatically skips when `NODE_ENV === 'test'` so automated tests run fast).

---

## 4. Connected Next Step
- Next: **Task 3.3** — Add **`POST /api/auth/refresh`** (with refresh token rotation + stolen-token reuse detection!) and **`POST /api/auth/logout`**.

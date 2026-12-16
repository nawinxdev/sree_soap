---
title: Task 3.1 - Password and JWT Utilities
date: 2026-12-16
tags:
  - auth
  - security
  - jwt
  - bcrypt
  - sree-soap
status: done
---

# Task 3.1 — Password Hashing & JWT Utilities

Up: [[00 - Home]] | Previous: [[Task 2.5 - Database Seeding]] | Tracker: [[00 - Micro-Task Tracker]]

---

## 1. What We Built
- Installed `jsonwebtoken` and `@types/jsonwebtoken`.
- Created `src/common/utils/password.ts`:
  - `hashPassword(plain)` — hashes passwords with `bcryptjs` (cost factor `12`).
  - `verifyPassword(plain, hash)` — safely checks a login password against the stored hash.
- Created `src/common/utils/jwt.ts`:
  - `signAccessToken({ sub, role })` / `verifyAccessToken(token)` — short-lived (`15m`) access JWT signed with `JWT_ACCESS_SECRET`.
  - `signRefreshToken(userId)` / `verifyRefreshToken(token)` — longer-lived (`7d`) refresh JWT with a unique `jti` (UUID), signed with a **separate** `JWT_REFRESH_SECRET`.
  - `hashToken(rawToken)` — SHA-256 hex digest (64 chars) used to store refresh tokens safely in PostgreSQL.

---

## 2. Why Two Separate JWT Secrets & Two Hash Algorithms?

```mermaid
flowchart LR
    A[Plain Password] -->|bcrypt cost 12 - intentionally SLOW| B[users.password_hash]
    C[Refresh JWT - already high entropy] -->|SHA-256 - FAST| D[refresh_tokens.token_hash]
    E[Access JWT] -->|Signed with JWT_ACCESS_SECRET| F[Sent on API requests: 15m]
    C -->|Signed with JWT_REFRESH_SECRET| G[Only used at /api/auth/refresh: 7d]
```

### Key Security Concepts
1. **Why `bcrypt` for passwords, but `SHA-256` for refresh tokens?**
   - Passwords are short and guessable (`"Soap@1234"`), so `bcrypt` is **intentionally slow** (cost 12) + salted to defeat brute-force attacks.
   - Refresh JWTs are already long, random, cryptographically signed strings — fast `SHA-256` is perfect and lets PostgreSQL look up `WHERE token_hash = $1` instantaneously using our `@unique` index!
2. **Why separate `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`?**
   - If someone tries to send a 7-day refresh token in `Authorization: Bearer <refreshToken>` to call `/api/orders`, `verifyAccessToken()` immediately rejects it with `401 UNAUTHORIZED` because the signature doesn't match `JWT_ACCESS_SECRET`.
3. **Why include `jti` (JWT ID) on Refresh Tokens?**
   - Guarantees every refresh token issued in the same second still produces a completely unique JWT string and unique `token_hash` in PostgreSQL.

---

## 3. Connected Next Step
- Next: **Task 3.2** — Build the Auth module's Zod schemas, service, controller, routes, and OpenAPI docs for **`POST /api/auth/register`** and **`POST /api/auth/login`**!

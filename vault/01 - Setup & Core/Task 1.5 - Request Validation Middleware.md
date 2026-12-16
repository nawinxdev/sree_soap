---
title: Task 1.5 - Request Validation Middleware
date: 2026-12-16
tags:
  - setup
  - express
  - zod
  - middleware
  - security
  - sree-soap
status: done
---

# Task 1.5 — Generic Zod Request Validation Middleware

Up: [[00 - Home]] | Previous: [[Task 1.4 - Global Error Handling]] | Tracker: [[00 - Micro-Task Tracker]]

---

## 1. What We Built
- `src/common/middleware/validate.ts` — A reusable Express middleware factory `validate({ params?, query?, body? })` that validates incoming HTTP requests with Zod before they ever reach a controller.
- `src/common/types/express.d.ts` — TypeScript declaration merging that adds `req.validated` to Express's `Request` type so TypeScript knows about it everywhere.

---

## 2. Why This Exists
Without validation middleware, controllers have to manually check `if (!req.body.email)` or `Number(req.query.page)`, and unexpected extra fields (like a user sending `{ "role": "ADMIN" }` during registration!) can sneak into your service.

With `validate(...)`:
1. **Fail early at the door**: Bad inputs never touch your controller, service, or database.
2. **Collects all errors at once**: If both `query.page` and `body.name` are wrong, the client gets every issue in a single `400 VALIDATION_ERROR` response.
3. **Automatic stripping**: Zod's default `z.object(...)` strips unknown keys (so `{ name: "Neem Soap", role: "ADMIN" }` becomes `{ name: "Neem Soap" }`).
4. **Type coercion**: `?page=2` (string in URL) becomes `page: 2` (`number`) automatically.

---

## 3. How a Request Flows Through `validate()`

```mermaid
flowchart LR
    A[Incoming Request] --> B["validate({ params, query, body })"]
    B -->|Any Zod errors| C[next ValidationError -> errorHandler]
    C --> D[400 VALIDATION_ERROR + field details]
    B -->|All valid| E[Attach req.validated + clean req.body]
    E --> F[next -> Controller runs with trusted data]
```

---

## 4. Key Concepts Learned

> [!warning] Express 5 Gotcha: `req.query` is Read-Only!
> In Express 4, many tutorials did `req.query = parsed.data`. In **Express 5**, `req.query` is a getter-only property, so reassigning it crashes with `TypeError: Cannot set property query...`.
>
> **Our clean fix:** Store validated `params`, `query`, and `body` on `req.validated`, and also replace `req.body` (which is still writable).

- **Middleware Factory Pattern**: `validate(schemas)` is a function that *returns* an Express middleware `(req, res, next) => { ... }`. This lets every route plug in its own Zod schemas in one line:
  ```ts
  router.post('/products', validate({ body: createProductSchema }), createProductController);
  ```
- **TypeScript Declaration Merging (`express.d.ts`)**: `declare global { namespace Express { interface Request { ... } } }` extends Express's built-in `Request` interface without editing `node_modules`.

---

## 5. Connected Next Step
- Next: **Task 1.6** — Wire up `@asteasolutions/zod-to-openapi` + `swagger-ui-express` so our API has interactive Swagger UI docs at `/api/docs` and `/api/docs.json`!

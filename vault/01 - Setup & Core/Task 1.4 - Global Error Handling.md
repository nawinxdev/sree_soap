---
title: Task 1.4 - Global Error Handling
date: 2026-12-16
tags:
  - setup
  - express
  - errors
  - middleware
  - sree-soap
status: done
---

# Task 1.4 — Custom `AppError` & Global Error Handler

Up: [[00 - Home]] | Previous: [[Task 1.3 - Express App and Health Check]] | Tracker: [[00 - Micro-Task Tracker]]

---

## 1. What We Built
- `src/common/errors/app-error.ts` — A base `AppError` class plus domain-specific error classes (`BadRequestError`, `ValidationError`, `UnauthorizedError`, `ForbiddenError`, `NotFoundError`, `ConflictError`, `OutOfStockError`, `InvalidOrderStateError`, `PaymentVerificationError`).
- `src/common/errors/error-handler.ts` — Two Express middlewares:
  1. `notFoundHandler` — Catches any request that didn't match a route and forwards a `404 NotFoundError`.
  2. `errorHandler` — Catches **every** error in the app and returns one consistent JSON shape.
- Wired both at the very bottom of `src/app.ts`.

---

## 2. Why This Matters
Without a global error handler:
- Every controller would repeat `try { ... } catch { res.status(500)... }`.
- Express's default error page sends **HTML** instead of JSON (breaking Swagger/Postman/mobile clients).
- Unexpected crashes could leak internal stack traces or database details to attackers.

With `AppError` + `errorHandler`:
- Any service can simply write `throw new OutOfStockError('Only 2 bars left')`.
- Express 5 automatically catches the thrown error (even inside `async` functions!) and passes it straight to `errorHandler`.
- Clients **always** receive the same clean JSON structure:

```json
{
  "timestamp": "2026-12-16T09:23:31.376Z",
  "status": 404,
  "error": "NOT_FOUND",
  "message": "Route GET /api/does-not-exist not found",
  "path": "/api/does-not-exist",
  "details": []
}
```

---

## 3. How Errors Flow Through Express

```mermaid
flowchart TD
    A[Request enters app.ts] --> B{Matches a route?}
    B -->|No| C[notFoundHandler creates NotFoundError]
    C --> E[errorHandler]
    B -->|Yes| D[Controller / Service runs]
    D -->|Throws AppError / ZodError / Bug| E[errorHandler: 4 args err, req, res, next]
    E -->|AppError| F[Return err.statusCode + err.code + err.message]
    E -->|ZodError| G[Return 400 VALIDATION_ERROR + field details]
    E -->|Bad JSON SyntaxError| H[Return 400 INVALID_JSON]
    E -->|Unknown Bug| I[Log full error on server -> Return safe 500 JSON]
```

---

## 4. Key Express Concepts Learned

> [!important] Why does `errorHandler` have 4 parameters `(err, req, res, _next)`?
> Express identifies an error-handling middleware strictly by its **function parameter count (`length === 4`)**. Even though `_next` is unused, removing it makes Express treat it as a normal middleware and skip it during errors!

> [!warning] Order in `src/app.ts` matters!
> `notFoundHandler` and `errorHandler` MUST be registered **after** all routes. Anything registered after `notFoundHandler` will never be reached!

---

## 5. Connected Next Step
- Next: **Task 1.5** — Create our generic Zod request validation middleware (`src/common/middleware/validate.ts`) so routes can validate `body`, `query`, and `params` in one line.

---
title: Task 1.3 - Express App and Health Check
date: 2026-12-16
tags:
  - setup
  - express
  - middleware
  - sree-soap
status: done
---

# Task 1.3 — Express App, Server Entry & `/api/health`

Up: [[00 - Home]] | Previous: [[Task 1.2 - Env Config Loader]] | Tracker: [[00 - Micro-Task Tracker]]

---

## 1. What We Built
- `src/app.ts` — Configures the Express application (global middleware + `GET /api/health`) and exports `app` **without** starting a network listener.
- `src/server.ts` — Imports `app` and `env`, binds to `env.PORT`, and handles graceful shutdown on `SIGINT` / `SIGTERM`.

---

## 2. Why Split `app.ts` and `server.ts`?

> [!important] Best Practice for Testability
> Keeping `app.listen()` out of `app.ts` lets **Supertest** (in Phase 10) import `app` directly and test every endpoint in memory without fighting over port `4000`.

---

## 3. What Happens When `GET /api/health` Arrives?

```mermaid
flowchart LR
    A[GET /api/health] --> B[helmet: sets security headers]
    B --> C[cors: checks allowed origin]
    C --> D[express.json: parses JSON body up to 1MB]
    D --> E[Route handler: /api/health]
    E --> F[200 OK + JSON data envelope]
```

### Middleware Explained Simply
1. **`helmet()`** — Automatically adds protective HTTP headers (like `X-Content-Type-Options: nosniff`, `X-Frame-Options`) so browsers don't fall for common attacks.
2. **`cors({ origin: env.CORS_ORIGIN, credentials: true })`** — Tells browsers which frontend URL is permitted to read responses from this API.
3. **`express.json({ limit: '1mb' })`** — Parses incoming JSON bodies into `req.body`, and rejects huge payloads (> 1 MB) to prevent memory abuse.
4. **Graceful shutdown (`SIGINT` / `SIGTERM`)** — When you press `Ctrl+C` or a cloud host stops the container, `server.close()` stops accepting new connections and finishes any in-flight requests before exiting cleanly.

---

## 4. Try It Yourself
Run the dev server locally:
```bash
npm run dev
```
Then open `http://localhost:4000/api/health` in your browser or Postman. You'll see:
```json
{
  "data": {
    "status": "ok",
    "environment": "development",
    "timestamp": "2026-12-16T09:15:43.831Z"
  }
}
```

---

## 5. Connected Next Step
- Next: **Task 1.4** — Add custom `AppError` classes (`NotFoundError`, `OutOfStockError`, etc.) and the global Express error handler (`error-handler.ts`).

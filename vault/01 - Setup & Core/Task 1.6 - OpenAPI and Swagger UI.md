---
title: Task 1.6 - OpenAPI and Swagger UI
date: 2026-12-16
tags:
  - setup
  - openapi
  - swagger
  - zod
  - sree-soap
status: done
---

# Task 1.6 — OpenAPI 3.1 & Swagger UI (`/api/docs`)

Up: [[00 - Home]] | Previous: [[Task 1.5 - Request Validation Middleware]] | Tracker: [[00 - Micro-Task Tracker]]

---

## 1. What We Built
- Installed `@asteasolutions/zod-to-openapi` (v7, compatible with Zod v3) and `swagger-ui-express`.
- Created `src/config/swagger.ts`:
  - Calls `extendZodWithOpenApi(z)` so any Zod schema can attach OpenAPI metadata.
  - Exports a shared `openApiRegistry` where every future module (`auth`, `products`, `cart`, `orders`) registers its own endpoints and schemas.
  - Pre-registers `bearerAuth` (so Swagger UI gets the **"Authorize"** JWT button) and `ErrorResponse`.
  - Documents our first endpoint: `GET /api/health`.
- Mounted two routes in `src/app.ts`:
  - `GET /api/docs.json` — Raw OpenAPI 3.1 specification (great for importing straight into Postman!).
  - `GET /api/docs` — Interactive Swagger UI where you can test every endpoint directly in the browser.

---

## 2. Why "Zod -> OpenAPI" Is a Superpower

In many projects, developers write API docs separately in a YAML file — and within 2 weeks, the docs go out of date!
With `@asteasolutions/zod-to-openapi`, **one Zod schema does 3 jobs at once**:

```mermaid
flowchart LR
    A[Single Zod Schema] --> B[TypeScript compile-time types]
    A --> C["Runtime request validation (validate.ts)"]
    A --> D[Live OpenAPI 3.1 JSON & Swagger UI]
```

---

## 3. Try It Yourself
1. Start (or keep running) the dev server: `npm run dev`
2. Open **`http://localhost:5000/api/docs`** in your browser.
3. Expand **Health -> `GET /api/health`** -> click **Try it out** -> **Execute**!
4. Open **`http://localhost:5000/api/docs.json`** to see the raw OpenAPI 3.1 JSON.

---

## 4. Phase 1 Complete!
All 6 tasks of **Phase 1 (Project Bootstrap & Core Express Setup)** are done!
- Next: **Phase 2 / Task 2.1** — Initialize **Prisma ORM**, connect to your **Supabase** PostgreSQL database (`DATABASE_URL` + `DIRECT_URL`), and create `src/config/prisma.ts`.

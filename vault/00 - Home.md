---
title: Sree Soap Shop — Learning Vault Home
tags:
  - moc
  - sree-soap
  - backend
status: in-progress
---

# Sree Soap Shop — Backend Learning Vault

Welcome to your code-understanding vault for **Sree Soap Shop**! Every time we build a small micro-task in code, we add a note here explaining **what we built**, **why it exists**, **how data/requests flow through it**, and update the visual canvas.

> [!tip] How to use this vault in Obsidian
> 1. Open `n:\sree_soap\vault` as a vault in Obsidian (**Open folder as vault**).
> 2. Open **Graph View** (`Ctrl + G`) to see how code files and concepts connect via `[[wikilinks]]`.
> 3. Open [[Architecture Map.canvas]] to see the visual request pipeline grow step by step.

---

## Navigation

- 📋 [[00 - Micro-Task Tracker]] — Step-by-step bite-sized task checklist
- 🗺️ [[Architecture Map.canvas]] — Visual diagram of layers, files, and request flow

---

## Tech Stack Quick Reference

| Layer | Technology |
|---|---|
| Runtime & Language | Node.js + TypeScript |
| Web Framework | Express |
| Database | PostgreSQL (Supabase free tier) |
| ORM & Migrations | Prisma ORM |
| Validation & Docs | Zod + `@asteasolutions/zod-to-openapi` + Swagger UI |
| Auth | Custom JWT (Access + Refresh rotation) + `argon2` |
| Image Storage | Supabase Storage + `multer` |
| Payments | Mock `PaymentProvider` (HMAC-SHA256) + COD |
| Testing | Vitest + Supertest + Postman |

---

## Learning Modules (Grows as We Build)

### 01 — Setup & Core
- [[Task 1.1 - Project Bootstrap]] — `package.json`, `tsconfig.json`, `.gitignore`, `.env.example`
- [[Task 1.2 - Env Config Loader]] — `src/config/env.ts` (Zod fail-fast validation)
- [[Task 1.3 - Express App and Health Check]] — `src/app.ts`, `src/server.ts`, `GET /api/health`
- [[Task 1.4 - Global Error Handling]] — `AppError` classes, `notFoundHandler`, `errorHandler`
- [[Task 1.5 - Request Validation Middleware]] — `validate.ts` + `express.d.ts` (Express 5 safe)
- [[Task 1.6 - OpenAPI and Swagger UI]] — `swagger.ts`, `/api/docs`, `/api/docs.json`

### 02 — Database & Prisma
- [[Task 2.1 - Prisma and Supabase Connection]] — `prisma/schema.prisma`, `src/config/prisma.ts`, Supabase pooled vs direct URLs
- [[Task 2.2 - Users Auth and Address Models]] — `Role`, `User`, `RefreshToken`, `Address` tables
- [[Task 2.3 - Catalog Models]] — `Category`, `Product` (soap fields, `Decimal`, `version`), `ProductImage`
- [[Task 2.4 - Cart Order and Payment Models]] — `Cart`, `CartItem`, `Order` (snapshots), `OrderItem`, `Payment`
- [[Task 2.5 - Database Seeding]] — `prisma/seed.ts` (idempotent `upsert` for 1 Admin, 4 categories, 10 soaps)

### 03 — Auth & Users
- [[Task 3.1 - Password and JWT Utilities]] — `password.ts` (bcrypt) & `jwt.ts` (separate access/refresh secrets, `jti`, SHA-256)
- [[Task 3.2 - Register and Login]] — `POST /api/auth/register` & `POST /api/auth/login` (first full module slice + rate limiting)

### 04 — Catalog & Storage
- *(Pending)*

### 05 — Cart & Orders
- *(Pending)*

### 06 — Payments & Admin
- *(Pending)*

### Core Concepts
- *(Concept notes like Middleware, Transactions, Optimistic Locking, and JWT Rotation will link here as we encounter them.)*

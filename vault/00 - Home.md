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

### 02 — Database & Prisma
- *(Pending)*

### 03 — Auth & Users
- *(Pending)*

### 04 — Catalog & Storage
- *(Pending)*

### 05 — Cart & Orders
- *(Pending)*

### 06 — Payments & Admin
- *(Pending)*

### Core Concepts
- *(Concept notes like Middleware, Transactions, Optimistic Locking, and JWT Rotation will link here as we encounter them.)*

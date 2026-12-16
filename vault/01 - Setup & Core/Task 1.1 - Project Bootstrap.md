---
title: Task 1.1 - Project Bootstrap
date: 2026-12-16
tags:
  - setup
  - typescript
  - express
  - sree-soap
status: done
---

# Task 1.1 — Project Bootstrap

Up: [[00 - Home]] | Tracker: [[00 - Micro-Task Tracker]] | Visual Map: [[Architecture Map.canvas]]

---

## 1. What We Built
We created the four foundation files for our Node.js + TypeScript backend and installed our first minimal set of packages:
- `package.json` — Project metadata, npm scripts, and Phase 1 dependencies.
- `tsconfig.json` — TypeScript compiler rules (strict type checking).
- `.gitignore` — Tells Git which files to never commit (like `node_modules/` and `.env`).
- `.env.example` — Template listing every secret/config variable the app needs, with safe placeholders.

---

## 2. Why Each File Exists

### `package.json`
Instead of installing all 30 packages on day one, we only installed what **Phase 1** needs so you know why every package is here:
- **`express` (v5)**: Our HTTP web server.
  > [!tip] Why Express 5 is great
  > In Express 4, if an `async` route handler threw an error, Express missed it unless you wrapped every route in `try/catch`. **Express 5 automatically catches rejected promises** and sends them to our global error handler!
- **`zod`**: Validates incoming requests and environment variables at runtime, and automatically gives us TypeScript types.
- **`dotenv`**: Reads key-value pairs from a local `.env` file into `process.env`.
- **`helmet`**: Sets safe HTTP security headers automatically (protects against common web attacks).
- **`cors`**: Controls which browser origins are allowed to call our API.
- **`express-rate-limit`**: Protects endpoints (like `/api/auth/login`) from brute-force spam.
- **`tsx` (dev)**: Runs TypeScript directly (`tsx watch src/server.ts`) with instant auto-reload on save — no manual compile step during development.

### `tsconfig.json`
- `"strict": true` turns on all of TypeScript's safety checks (catching `null`/`undefined` bugs before you even run the code).
- `"rootDir": "src"` and `"outDir": "dist"` mean all your source code lives in `src/`, and `npm run build` compiles clean JavaScript into `dist/`.

### `.gitignore` & `.env.example`
> [!warning] Golden Security Rule
> Never commit `.env` (real passwords, Supabase keys, JWT secrets) to Git. Only commit `.env.example` so anyone setting up the project knows which variables to fill in.

---

## 3. Scripts You Can Run Now

| Command | What it does |
|---|---|
| `npm run dev` | Starts the server with live reload (`tsx watch src/server.ts`) |
| `npm run typecheck` | Checks all TypeScript types without outputting files (`tsc --noEmit`) |
| `npm run build` | Compiles `src/` -> `dist/` JavaScript |
| `npm start` | Runs the compiled `dist/server.js` (production style) |

---

## 4. Connected Next Step
- Next: **Task 1.2** — Create `src/config/env.ts` to validate `.env` variables with Zod at startup (fail fast if any required secret is missing).

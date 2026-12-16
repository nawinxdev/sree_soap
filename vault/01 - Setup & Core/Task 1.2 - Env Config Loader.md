---
title: Task 1.2 - Env Config Loader
date: 2026-12-16
tags:
  - setup
  - config
  - zod
  - security
  - sree-soap
status: done
---

# Task 1.2 — Zod-Validated Environment Loader (`src/config/env.ts`)

Up: [[00 - Home]] | Previous: [[Task 1.1 - Project Bootstrap]] | Tracker: [[00 - Micro-Task Tracker]]

---

## 1. What We Built
- `src/config/env.ts` — Loads `.env` via `dotenv/config`, validates every variable with **Zod**, and exports a strongly typed, frozen `env` object.
- `.env` *(gitignored)* — Local development config with dev-only secrets so we can run and test immediately.

---

## 2. Why This File Exists ("Fail Fast")

Without `src/config/env.ts`, code scatters `process.env.JWT_ACCESS_SECRET` everywhere:
1. TypeScript thinks every `process.env.X` is `string | undefined`.
2. Numbers like `PORT="4000"` arrive as strings.
3. If you forget a secret, the server starts up fine and **only crashes later** when a user tries to log in!

With `src/config/env.ts`:
- The **very first thing** the server does on startup is validate all env vars.
- If anything is missing or too short (like a weak JWT secret under 32 chars), it prints the exact field name and exits immediately (`process.exit(1)`).
- Everywhere else in the codebase, you import `env` instead of `process.env`, getting full autocomplete and real types (`env.PORT` is a `number`).

---

## 3. How It Works (Step-by-Step Flow)

```mermaid
flowchart LR
    A[.env file] -->|import dotenv/config| B[process.env strings]
    B -->|envSchema.safeParse| C{Valid?}
    C -->|No| D[Print exact missing/bad fields & exit 1]
    C -->|Yes| E[Object.freeze parsed.data]
    E -->|export const env| F[Used by server, auth, payments, DB]
```

---

## 4. Key Concepts in This File

- **`z.coerce.number()`**: Environment variables are *always* strings (`"4000"`, `"60"`). `z.coerce.number()` converts `"4000"` -> `4000` before checking `.int().positive()`.
- **`safeParse()` vs `parse()`**: `parse()` throws a giant stack trace; `safeParse()` returns `{ success: false, error }` so we can print a clean bullet list of broken variables.
- **`Object.freeze(parsed.data)`**: Prevents any file from accidentally mutating `env.PORT = 9999` at runtime.
- **Phased requirements**: `DATABASE_URL` and `SUPABASE_*` are `.optional()` during Phase 1 so the Express server can boot before we wire up Supabase in Phase 2 and Phase 5.

> [!tip] Rule for the rest of the project
> Never read `process.env` directly inside controllers or services — always `import { env } from '../config/env'`.

> [!warning] Priority Order (Why `.default()` didn't override `.env`)
> Values are resolved in this order:
> 1. **OS / Shell environment** (highest priority)
> 2. **`.env` file** (`PORT=5000`)
> 3. **Zod `.default(...)`** in `env.ts` (fallback *only* when the variable is missing/`undefined`)
>
> Also, `tsx watch` watches `.ts` files, not `.env` — so after editing `.env`, restart `npm run dev` (`Ctrl+C` -> `npm run dev`).

---

## 5. Connected Next Step
- Next: **Task 1.3** — Create our minimal Express app (`src/app.ts`), HTTP server entry (`src/server.ts`), and `GET /api/health`.

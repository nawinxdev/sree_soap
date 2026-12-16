---
title: Task 2.3 - Catalog Models
date: 2026-12-16
tags:
  - database
  - prisma
  - catalog
  - schema
  - sree-soap
status: done
---

# Task 2.3 — `Category`, `Product`, and `ProductImage` Models

Up: [[00 - Home]] | Previous: [[Task 2.2 - Users Auth and Address Models]] | Tracker: [[00 - Micro-Task Tracker]]

---

## 1. What We Built
Added our three catalog tables to `prisma/schema.prisma` and regenerated Prisma Client (`prisma.category`, `prisma.product`, `prisma.productImage`).

```mermaid
erDiagram
    categories ||--o{ products : "contains (onDelete: Restrict)"
    products ||--o{ product_images : "has gallery (onDelete: Cascade)"
```

---

## 2. Why Every Design Choice Matters

### `categories` (`model Category`)
- Has both `name` (`@unique`) and URL-friendly `slug` (`@unique`, e.g., `"herbal-soaps"`).
- Uses **`onDelete: Restrict`** on `Product -> Category` so an admin cannot accidentally delete a category that still has soaps inside it.

### `products` (`model Product`)
- **Handmade soap attributes**: `ingredients`, `scent`, `skinType`, `benefits`, `weightGrams`.
- **Money as `Decimal @db.Decimal(10, 2)`**:
  > [!warning] Never Use `Float` for Money!
  > In JavaScript/IEEE-754 floating point, `0.1 + 0.2 === 0.30000000000000004`. Using PostgreSQL `DECIMAL(10, 2)` (`Prisma.Decimal`) guarantees exact paise/rupee arithmetic.
- **Soft Delete (`isActive`)**: Deleting a soap sets `isActive = false` instead of `DELETE FROM products`, so past customer orders referencing that soap never break.
- **Optimistic Locking (`version`)**:
  > [!tip] How `version` Prevents Overselling
  > Suppose only **1 bar** of Neem Soap is left, and two customers click "Place Order" at the exact same millisecond. Both read `version = 5`. The first checkout updates `WHERE id = X AND version = 5 AND stock_qty >= 1` and bumps `version` to `6`. The second checkout sees `0 rows updated` and cleanly returns `409 OutOfStockError` instead of negative stock!
- **Composite Index `@@index([isActive, price])`**: Public catalog queries almost always filter `WHERE is_active = true` and filter/sort by `price` — this index makes those queries fast.

### `product_images` (`model ProductImage`)
- Stores `imageUrl` (public Supabase Storage URL) **and** `storagePath` (the object path inside the bucket, like `products/<id>/<uuid>.webp`) so when an admin deletes an image, our backend can delete both the file in Supabase Storage and the DB row cleanly.
- `isPrimary` + `sortOrder` control which photo shows first on product cards.

---

## 3. Connected Next Step
- Next: **Task 2.4** — Define the remaining models (`Cart`, `CartItem`, `Order`, `OrderItem`, `Payment`) and enums (`PaymentMethod`, `PaymentStatus`, `OrderStatus`, `PaymentProviderType`) to complete the entire database schema!

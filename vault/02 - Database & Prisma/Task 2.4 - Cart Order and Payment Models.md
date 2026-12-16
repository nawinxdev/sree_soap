---
title: Task 2.4 - Cart Order and Payment Models
date: 2026-12-16
tags:
  - database
  - prisma
  - cart
  - orders
  - payments
  - sree-soap
status: done
---

# Task 2.4 — `Cart`, `CartItem`, `Order`, `OrderItem`, and `Payment` Models

Up: [[00 - Home]] | Previous: [[Task 2.3 - Catalog Models]] | Tracker: [[00 - Micro-Task Tracker]]

---

## 1. What We Built
Completed the full 11-table database schema in `prisma/schema.prisma` by adding the commerce models and 4 new enums (`PaymentMethod`, `PaymentStatus`, `OrderStatus`, `PaymentProviderType`):

```mermaid
erDiagram
    users ||--o| carts : "1-to-1"
    carts ||--o{ cart_items : contains
    products ||--o{ cart_items : referenced_by
    users ||--o{ orders : places
    orders ||--o{ order_items : contains
    products ||--o{ order_items : referenced_by
    orders ||--o{ payments : has
```

---

## 2. Why Every Table Is Designed This Way

### `carts` & `cart_items`
- **1-to-1 Cart per User**: `carts.userId` has `@unique`, guaranteeing a customer never ends up with duplicate carts.
- **Composite Unique `@@unique([cartId, productId])`**: A single soap can appear only once in a cart — adding the same soap again increments `quantity` instead of creating duplicate rows.

### `orders` & `order_items`
- **Human-readable `orderNumber`**: e.g., `SOAP-20261216-0001` (`@unique`) — much friendlier for customer support than a raw UUID.
- **Immutable Snapshots**:
  - `orders.addressSnapshot` (`Json` / PostgreSQL JSONB) freezes the exact delivery address used at checkout.
  - `order_items.productNameSnapshot`, `productSlugSnapshot`, and `unitPriceSnapshot` freeze what the customer bought and what they paid.
  > [!important] Why Snapshots Are Mandatory in E-Commerce
  > If you raise the price of Neem Soap from ₹180 to ₹220 next month, or the customer deletes their old address, last month's invoice MUST still show ₹180 and the original address!
- **Pricing Breakdown**: Stores `subtotal`, `shippingFee`, and `totalAmount` separately (all `Decimal(10, 2)`), making receipts and dashboard revenue queries crystal clear.

### `payments`
- Linked `1-to-many` to `orders` (a customer might fail one online payment attempt and retry with a second).
- `provider` (`MOCK | RAZORPAY | STRIPE`) and `providerOrderId` (`@unique`) make our schema ready for real Razorpay/Stripe in Phase 2 without changing a single column!

---

## 3. Connected Next Step
- Next: **Task 2.5** — Write `prisma/seed.ts` (1 Admin user, 4 soap categories, and 10 sample handmade soaps) and hook up `prisma.seed` in `package.json`!
  *(And once your Supabase `DATABASE_URL` + `DIRECT_URL` are in `.env`, we'll run our first migration + seed right into Supabase!)*

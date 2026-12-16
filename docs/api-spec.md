# REST API Specification & Core Workflows

Base URL: `/api`  
Swagger UI: `/api/docs` | OpenAPI Spec: `/api/docs.json` | Health Check: `GET /api/health`

---

## 1. Response Conventions

### Success Response
```json
{
  "data": { ... },
  "meta": { "page": 1, "limit": 12, "total": 42, "totalPages": 4 }
}
```
*(Omit `meta` on non-paginated endpoints. Return `204 No Content` for hard deletes where appropriate.)*

### Error Response
```json
{
  "timestamp": "2026-12-16T10:30:00.000Z",
  "status": 400,
  "error": "VALIDATION_ERROR",
  "message": "Invalid request payload",
  "path": "/api/orders",
  "details": [{ "field": "addressId", "message": "Invalid uuid" }]
}
```

---

## 2. Endpoints

### Health
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Server & database connectivity check |

### Auth
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register a new `CUSTOMER` account, returns user + tokens |
| `POST` | `/api/auth/login` | Public | Authenticate email/password, returns access + refresh tokens |
| `POST` | `/api/auth/refresh` | Public | Rotate refresh token, returns new access + refresh tokens |
| `POST` | `/api/auth/logout` | Auth | Revoke provided refresh token |

### Users & Addresses
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/users/me` | Auth | Get current user profile |
| `PATCH` | `/api/users/me` | Auth | Update name / phone |
| `GET` | `/api/users/me/addresses` | Customer | List saved addresses |
| `POST` | `/api/users/me/addresses` | Customer | Create a new address (handles `isDefault` unset on others) |
| `PUT` | `/api/users/me/addresses/:id` | Customer | Update own address |
| `DELETE` | `/api/users/me/addresses/:id` | Customer | Delete own address |

### Catalog (Public)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/categories` | Public | List all categories |
| `GET` | `/api/products` | Public | List active products (`page`, `limit`, `category`, `minPrice`, `maxPrice`, `scent`, `skinType`, `sort`, `q`) |
| `GET` | `/api/products/:slug` | Public | Get active product detail with ordered images |

### Cart (Customer)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/cart` | Customer | Get cart with items, live prices, subtotal, estimated shipping, and stock flags |
| `POST` | `/api/cart/items` | Customer | Add product `{ productId, quantity }` (increments if already in cart, validates stock) |
| `PUT` | `/api/cart/items/:itemId` | Customer | Set item quantity `{ quantity }` (validates stock; `quantity >= 1`) |
| `DELETE` | `/api/cart/items/:itemId` | Customer | Remove item from cart |
| `DELETE` | `/api/cart` | Customer | Clear entire cart |

### Orders (Customer)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/orders` | Customer | Place order from cart `{ addressId, paymentMethod: "COD" \| "ONLINE" }` |
| `GET` | `/api/orders` | Customer | List own orders (paginated, newest first) |
| `GET` | `/api/orders/:id` | Customer | Get single own order detail (items, address snapshot, payment records) |
| `POST` | `/api/orders/:id/cancel` | Customer | Cancel own order if status is `PLACED`, `CONFIRMED`, or `PACKED` (restores stock) |

### Payments (Simulated Online Gateway)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/payments/create/:orderId` | Customer | Create provider order via `PaymentProvider` for an `ONLINE` order in `PENDING` state |
| `POST` | `/api/payments/mock/simulate` | Customer (dev/test) | Simulate checkout outcome (`SUCCEED` or `FAIL`) for a `providerOrderId`; returns `providerPaymentId` + valid HMAC `signature` |
| `POST` | `/api/payments/verify` | Customer | Verify `{ orderId, providerOrderId, providerPaymentId, signature }`; marks payment `PAID` and order `CONFIRMED` |
| `POST` | `/api/payments/webhook` | Public (HMAC header) | Idempotent webhook handler (`payment.captured` / `payment.failed`) verified via `x-payment-signature` |

### Admin
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/admin/categories` | Admin | Create category |
| `PUT` | `/api/admin/categories/:id` | Admin | Update category |
| `DELETE` | `/api/admin/categories/:id` | Admin | Delete category (blocked if products exist) |
| `GET` | `/api/admin/products` | Admin | List all products (including inactive) |
| `POST` | `/api/admin/products` | Admin | Create product |
| `PUT` | `/api/admin/products/:id` | Admin | Update product details |
| `DELETE` | `/api/admin/products/:id` | Admin | Soft-delete product (`isActive = false`) |
| `PATCH` | `/api/admin/products/:id/stock` | Admin | Adjust stock `{ stockQty }` or `{ delta }` |
| `POST` | `/api/admin/products/:id/images` | Admin | Upload product image (multipart `file`, optional `isPrimary`, `sortOrder`) |
| `DELETE` | `/api/admin/products/:id/images/:imageId` | Admin | Delete image from Supabase Storage and DB |
| `GET` | `/api/admin/orders` | Admin | List all orders (filter by `orderStatus`, `paymentStatus`, `paymentMethod`, date range) |
| `PATCH` | `/api/admin/orders/:id/status` | Admin | Transition order status `{ orderStatus }` |
| `GET` | `/api/admin/dashboard/summary` | Admin | Total orders, revenue (PAID), orders by status, low-stock products (`stockQty <= 5`), top 5 soaps |

---

## 3. Core Workflows

### 3.1 Checkout (COD)
Inside a single `prisma.$transaction`:
1. Load customer's cart with products; reject if empty (`400`) or any product is inactive (`409`).
2. Verify `addressId` belongs to customer; serialize into `addressSnapshot`.
3. For each cart item, perform optimistic-lock stock deduction:
   ```ts
   const updated = await tx.product.updateMany({
     where: { id: item.productId, isActive: true, version: item.product.version, stockQty: { gte: item.quantity } },
     data: { stockQty: { decrement: item.quantity }, version: { increment: 1 } },
   });
   if (updated.count === 0) throw new OutOfStockError(...);
   ```
4. Compute `subtotal`, `shippingFee` (0 if `subtotal >= FREE_SHIPPING_THRESHOLD` else `FLAT_SHIPPING_FEE`), and `totalAmount`.
5. Create `Order` (`paymentMethod = COD`, `paymentStatus = PENDING`, `orderStatus = PLACED`) and `OrderItem` snapshots.
6. Delete all `CartItem` rows for this cart.
7. Later, when Admin transitions status to `DELIVERED`, automatically set `paymentStatus = PAID`.

### 3.2 Checkout (Simulated Online Payment)
1. Customer calls `POST /api/orders` with `paymentMethod: "ONLINE"`.
   - Same transactional stock reservation & cart clearing as COD, with `paymentStatus = PENDING`, `orderStatus = PLACED`.
2. Customer calls `POST /api/payments/create/:orderId` -> creates `Payment` row with `provider = MOCK`, `providerOrderId`.
3. *(In Swagger/Postman)* Customer calls `POST /api/payments/mock/simulate` with `{ providerOrderId, outcome: "SUCCEED" | "FAIL" }`.
   - On `SUCCEED`, returns `{ providerOrderId, providerPaymentId, signature }`.
4. Customer calls `POST /api/payments/verify` with those values:
   - Server verifies HMAC-SHA256 signature.
   - Inside transaction: marks `Payment.status = PAID`, `Order.paymentStatus = PAID`, `Order.orderStatus = CONFIRMED`.
5. On `FAIL` (or failed webhook):
   - Marks `Payment.status = FAILED`, `Order.paymentStatus = FAILED`, `Order.orderStatus = CANCELLED`, and **restores reserved stock** (idempotently — only if not already cancelled).

### 3.3 Order Status State Machine
Allowed transitions (enforced in `orders.service.ts`):
- `PLACED` -> `CONFIRMED` | `CANCELLED`
- `CONFIRMED` -> `PACKED` | `CANCELLED`
- `PACKED` -> `SHIPPED` | `CANCELLED`
- `SHIPPED` -> `DELIVERED`
- `DELIVERED` -> *(terminal)*
- `CANCELLED` -> *(terminal)*

Any other transition throws `InvalidOrderStateError` (`409 Conflict`). Cancelling restores `stockQty` inside a transaction.

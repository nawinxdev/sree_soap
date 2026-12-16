# Database Schema & Data Model (PostgreSQL + Prisma)

## 1. Entity Relationship Diagram

```mermaid
erDiagram
    users ||--o{ refresh_tokens : has
    users ||--o{ addresses : has
    users ||--o| carts : owns
    users ||--o{ orders : places
    categories ||--o{ products : contains
    products ||--o{ product_images : has
    carts ||--o{ cart_items : contains
    products ||--o{ cart_items : referenced_by
    orders ||--o{ order_items : contains
    products ||--o{ order_items : referenced_by
    orders ||--o{ payments : has
```

---

## 2. Key Design Rules

1. **Money Precision**: Always use PostgreSQL `DECIMAL(10, 2)` (`Prisma.Decimal`), never `Float` / IEEE-754 double.
2. **Immutable Order Snapshots**: Store `addressSnapshot` (JSONB) on `orders`, and `productNameSnapshot`, `productSlugSnapshot`, `unitPriceSnapshot` on `order_items` so future product edits or address deletions never alter historical orders.
3. **Soft Delete Products**: Never hard-delete products referenced by `order_items`. Set `isActive = false` instead.
4. **Optimistic Locking for Stock**: `products.version` increments on every stock mutation. Checkout uses conditional update (`where: { id, version, stockQty: { gte: qty } }`) inside `prisma.$transaction` to prevent overselling under concurrent requests.
5. **Single Cart per User**: `carts.userId` is `@unique`; `cart_items` has a composite unique constraint on `(cartId, productId)`.
6. **UUID Primary Keys**: Use `uuid()` primary keys to avoid exposing sequential business counts (e.g., total users/orders) in public API URLs.

---

## 3. Complete Prisma Schema (`prisma/schema.prisma`)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL") // Supabase Pooled connection (Transaction/Session Pooler)
  directUrl = env("DIRECT_URL")   // Supabase Direct connection (used by Prisma Migrate)
}

enum Role {
  CUSTOMER
  ADMIN
}

enum PaymentMethod {
  ONLINE
  COD
}

enum PaymentStatus {
  PENDING
  PAID
  FAILED
  REFUNDED
}

enum OrderStatus {
  PLACED
  CONFIRMED
  PACKED
  SHIPPED
  DELIVERED
  CANCELLED
}

enum PaymentProviderType {
  MOCK
  RAZORPAY
  STRIPE
}

model User {
  id           String         @id @default(uuid()) @db.Uuid
  name         String         @db.VarChar(120)
  email        String         @unique @db.VarChar(255)
  phone        String?        @db.VarChar(20)
  passwordHash String         @map("password_hash")
  role         Role           @default(CUSTOMER)
  createdAt    DateTime       @default(now()) @map("created_at")
  updatedAt    DateTime       @updatedAt @map("updated_at")

  refreshTokens RefreshToken[]
  addresses     Address[]
  cart          Cart?
  orders        Order[]

  @@index([email])
  @@map("users")
}

model RefreshToken {
  id        String    @id @default(uuid()) @db.Uuid
  userId    String    @map("user_id") @db.Uuid
  tokenHash String    @unique @map("token_hash")
  expiresAt DateTime  @map("expires_at")
  revokedAt DateTime? @map("revoked_at")
  createdAt DateTime  @default(now()) @map("created_at")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@map("refresh_tokens")
}

model Address {
  id        String   @id @default(uuid()) @db.Uuid
  userId    String   @map("user_id") @db.Uuid
  fullName  String   @map("full_name") @db.VarChar(120)
  phone     String   @db.VarChar(20)
  line1     String   @db.VarChar(255)
  line2     String?  @db.VarChar(255)
  city      String   @db.VarChar(100)
  state     String   @db.VarChar(100)
  pincode   String   @db.VarChar(20)
  isDefault Boolean  @default(false) @map("is_default")
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@map("addresses")
}

model Category {
  id          String    @id @default(uuid()) @db.Uuid
  name        String    @unique @db.VarChar(100)
  slug        String    @unique @db.VarChar(120)
  description String?   @db.Text
  createdAt   DateTime  @default(now()) @map("created_at")
  updatedAt   DateTime  @updatedAt @map("updated_at")

  products Product[]

  @@index([slug])
  @@map("categories")
}

model Product {
  id          String         @id @default(uuid()) @db.Uuid
  categoryId  String         @map("category_id") @db.Uuid
  name        String         @db.VarChar(160)
  slug        String         @unique @db.VarChar(180)
  description String         @db.Text
  ingredients String         @db.Text
  scent       String         @db.VarChar(100)
  skinType    String?        @map("skin_type") @db.VarChar(100)
  benefits    String?        @db.Text
  weightGrams Int            @map("weight_grams")
  price       Decimal        @db.Decimal(10, 2)
  stockQty    Int            @default(0) @map("stock_qty")
  isActive    Boolean        @default(true) @map("is_active")
  version     Int            @default(0) // Optimistic locking counter
  createdAt   DateTime       @default(now()) @map("created_at")
  updatedAt   DateTime       @updatedAt @map("updated_at")

  category   Category       @relation(fields: [categoryId], references: [id], onDelete: Restrict)
  images     ProductImage[]
  cartItems  CartItem[]
  orderItems OrderItem[]

  @@index([slug])
  @@index([categoryId])
  @@index([isActive, price])
  @@map("products")
}

model ProductImage {
  id          String   @id @default(uuid()) @db.Uuid
  productId   String   @map("product_id") @db.Uuid
  imageUrl    String   @map("image_url") @db.Text
  storagePath String?  @map("storage_path") @db.Text // Supabase bucket path for cleanup
  isPrimary   Boolean  @default(false) @map("is_primary")
  sortOrder   Int      @default(0) @map("sort_order")
  createdAt   DateTime @default(now()) @map("created_at")

  product Product @relation(fields: [productId], references: [id], onDelete: Cascade)

  @@index([productId])
  @@map("product_images")
}

model Cart {
  id        String     @id @default(uuid()) @db.Uuid
  userId    String     @unique @map("user_id") @db.Uuid
  updatedAt DateTime   @updatedAt @map("updated_at")

  user  User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  items CartItem[]

  @@map("carts")
}

model CartItem {
  id        String   @id @default(uuid()) @db.Uuid
  cartId    String   @map("cart_id") @db.Uuid
  productId String   @map("product_id") @db.Uuid
  quantity  Int
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  cart    Cart    @relation(fields: [cartId], references: [id], onDelete: Cascade)
  product Product @relation(fields: [productId], references: [id], onDelete: Restrict)

  @@unique([cartId, productId])
  @@index([cartId])
  @@map("cart_items")
}

model Order {
  id              String        @id @default(uuid()) @db.Uuid
  orderNumber     String        @unique @map("order_number") @db.VarChar(32) // e.g., SOAP-20261216-0001
  userId          String        @map("user_id") @db.Uuid
  addressSnapshot Json          @map("address_snapshot")
  subtotal        Decimal       @db.Decimal(10, 2)
  shippingFee     Decimal       @map("shipping_fee") @db.Decimal(10, 2)
  totalAmount     Decimal       @map("total_amount") @db.Decimal(10, 2)
  paymentMethod   PaymentMethod @map("payment_method")
  paymentStatus   PaymentStatus @default(PENDING) @map("payment_status")
  orderStatus     OrderStatus   @default(PLACED) @map("order_status")
  createdAt       DateTime      @default(now()) @map("created_at")
  updatedAt       DateTime      @updatedAt @map("updated_at")

  user     User        @relation(fields: [userId], references: [id], onDelete: Restrict)
  items    OrderItem[]
  payments Payment[]

  @@index([userId, createdAt])
  @@index([orderStatus])
  @@map("orders")
}

model OrderItem {
  id                  String  @id @default(uuid()) @db.Uuid
  orderId             String  @map("order_id") @db.Uuid
  productId           String  @map("product_id") @db.Uuid
  productNameSnapshot String  @map("product_name_snapshot") @db.VarChar(160)
  productSlugSnapshot String  @map("product_slug_snapshot") @db.VarChar(180)
  unitPriceSnapshot   Decimal @map("unit_price_snapshot") @db.Decimal(10, 2)
  quantity            Int

  order   Order   @relation(fields: [orderId], references: [id], onDelete: Cascade)
  product Product @relation(fields: [productId], references: [id], onDelete: Restrict)

  @@index([orderId])
  @@index([productId])
  @@map("order_items")
}

model Payment {
  id                String              @id @default(uuid()) @db.Uuid
  orderId           String              @map("order_id") @db.Uuid
  provider          PaymentProviderType
  providerOrderId   String              @unique @map("provider_order_id") @db.VarChar(120)
  providerPaymentId String?             @map("provider_payment_id") @db.VarChar(120)
  signature         String?             @db.Text
  amount            Decimal             @db.Decimal(10, 2)
  status            PaymentStatus       @default(PENDING)
  createdAt         DateTime            @default(now()) @map("created_at")
  updatedAt         DateTime            @updatedAt @map("updated_at")

  order Order @relation(fields: [orderId], references: [id], onDelete: Cascade)

  @@index([orderId])
  @@map("payments")
}
```

---

## 4. Supabase Connection Note

Supabase provides two PostgreSQL connection strings — Prisma uses both:
- `DATABASE_URL`: **Transaction Pooler** URL (port `6543`, with `?pgbouncer=true`) — used by the running Express app.
- `DIRECT_URL`: **Direct Connection** URL (port `5432`) — used by `npx prisma migrate dev` and `npx prisma migrate deploy`.

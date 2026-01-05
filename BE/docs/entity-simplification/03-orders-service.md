# Orders Service - Entity Simplification Guide

## Service Overview

**Purpose:** Shopping cart and order management
**Port:** 3004
**Database:** PostgreSQL (orders_db)
**Dependencies:** artwork-service, identity-service, payments-service

## Current Entities

1. **Order** - Customer orders
2. **OrderItem** - Items within orders
3. **ShoppingCart** - User shopping carts
4. **CartItem** - Items in shopping carts

## Key Problems & Solutions

### Problem 1: CartItem Caches Artwork Data

**Current:** CartItem stores artwork title, image, price
**Solution:** **REMOVE** cached fields, fetch fresh data on cart load

**Rationale:**
- Cart is temporary (pre-purchase)
- Need latest price/availability
- Artwork might be sold/unpublished since added to cart

### Problem 2: OrderItem Caches Artwork Data

**Current:** OrderItem stores artwork title, image, description, price
**Solution:** **KEEP** as immutable historical snapshot

**Rationale:**
- Order is permanent historical record
- Customer bought what they saw at that price
- Even if artwork changes, order should show original data

## Simplified Entities

### Entity: ShoppingCart ✅ (No Changes)

```typescript
@Entity({ name: 'shopping_carts' })
export class ShoppingCart extends AbstractEntity {
  @PrimaryGeneratedColumn('uuid', { name: 'cart_id' })
  id!: string;

  /** @reference identity-service user.id */
  @Column({ name: 'user_id', type: 'uuid', unique: true })
  userId!: string;

  @Column({ name: 'total_items', type: 'int', default: 0 })
  totalItems!: number;

  @Column({ name: 'subtotal', type: 'decimal', precision: 12, scale: 2, default: 0 })
  subtotal!: number;

  @Column({ type: 'varchar', length: 3, default: 'USD' })
  currency!: string;

  @Column({ name: 'promo_code', type: 'varchar', length: 50, nullable: true })
  promoCode?: string | null;

  @Column({ name: 'discount_amount', type: 'decimal', precision: 12, scale: 2, default: 0 })
  discountAmount?: number | null;

  @Column({ name: 'last_activity_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  lastActivityAt!: Date;

  @Column({ name: 'expires_at', type: 'timestamp', nullable: true })
  expiresAt?: Date | null;
}
```

### Entity: CartItem 🔄 (Remove Cache)

**BEFORE:**
```typescript
class CartItem {
  artworkId: string;
  artworkTitle: string;        // ❌ REMOVE
  artworkImageUrl: string;     // ❌ REMOVE
  price: number;               // ❌ REMOVE
  sellerId: string;
  quantity: number;
}
```

**AFTER:**
```typescript
@Entity({ name: 'cart_items' })
export class CartItem extends AbstractEntity {
  @PrimaryGeneratedColumn('uuid', { name: 'cart_item_id' })
  id!: string;

  /** @reference orders-service ShoppingCart.id */
  @Column({ name: 'cart_id', type: 'uuid' })
  cartId!: string;

  /** @reference artwork-service Artwork.id */
  @Column({ name: 'artwork_id', type: 'uuid' })
  artworkId!: string;

  /** @reference identity-service SellerProfile.profileId */
  @Column({ name: 'seller_id', type: 'uuid' })
  sellerId!: string;

  @Column({ type: 'smallint', default: 1 })
  quantity!: number;

  @Column({ name: 'added_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  addedAt!: Date;

  // ❌ REMOVED: artworkTitle, artworkImageUrl, price
  // Fetch fresh data from artwork-service when loading cart
}
```

### Entity: Order ✅ (Add Documentation)

```typescript
@Entity({ name: 'orders' })
export class Order extends AbstractEntity {
  @PrimaryGeneratedColumn('uuid',{ name: 'order_id' })
  id!: string;

  /** @reference identity-service user.id */
  @Column({ name: 'collector_id', type: 'uuid' })
  collectorId!: string;

  @Column({ type: 'enum', enum: OrderStatus, default: OrderStatus.PENDING })
  status!: OrderStatus;

  @Column({ name: 'order_number', type: 'varchar', length: 50, unique: true })
  orderNumber!: string;

  @Column({ name: 'subtotal', type: 'decimal', precision: 12, scale: 2 })
  subtotal!: number;

  @Column({ name: 'shipping_cost', type: 'decimal', precision: 12, scale: 2, default: 0 })
  shippingCost!: number;

  @Column({ name: 'tax_amount', type: 'decimal', precision: 12, scale: 2, default: 0 })
  taxAmount!: number;

  @Column({ name: 'discount_amount', type: 'decimal', precision: 12, scale: 2, default: 0 })
  discountAmount?: number | null;

  @Column({ name: 'total_amount', type: 'decimal', precision: 12, scale: 2 })
  totalAmount!: number;

  @Column({ type: 'varchar', length: 3, default: 'USD' })
  currency!: string;

  @Column({ name: 'promo_code', type: 'varchar', length: 50, nullable: true })
  promoCode?: string | null;

  @Column({ name: 'shipping_address', type: 'jsonb', nullable: true })
  shippingAddress?: object | null;

  @Column({ name: 'billing_address', type: 'jsonb', nullable: true })
  billingAddress?: object | null;

  /** @reference payments-service PaymentTransaction.id */
  @Column({ name: 'payment_transaction_id', type: 'uuid', nullable: true })
  paymentTransactionId?: string | null;

  @Column({ name: 'payment_method', type: 'varchar', length: 50, nullable: true })
  paymentMethod?: string | null;

  @Column({ name: 'payment_status', type: 'varchar', length: 50, default: 'UNPAID' })
  paymentStatus!: string;

  // Lifecycle timestamps
  @Column({ name: 'confirmed_at', type: 'timestamp', nullable: true })
  confirmedAt?: Date | null;

  @Column({ name: 'shipped_at', type: 'timestamp', nullable: true })
  shippedAt?: Date | null;

  @Column({ name: 'delivered_at', type: 'timestamp', nullable: true })
  deliveredAt?: Date | null;

  @Column({ name: 'cancelled_at', type: 'timestamp', nullable: true })
  cancelledAt?: Date | null;
}
```

### Entity: OrderItem ✅ (Keep Snapshot, Add Docs)

```typescript
@Entity({ name: 'order_items' })
export class OrderItem extends AbstractEntity {
  @PrimaryGeneratedColumn('uuid', { name: 'order_item_id' })
  id!: string;

  /** @reference orders-service Order.id */
  @Column({ name: 'order_id', type: 'uuid' })
  orderId!: string;

  /** @reference artwork-service Artwork.id */
  @Column({ name: 'artwork_id', type: 'uuid' })
  artworkId!: string;

  /** @reference identity-service SellerProfile.profileId */
  @Column({ name: 'seller_id', type: 'uuid' })
  sellerId!: string;

  // ========================================
  // IMMUTABLE SNAPSHOT (captured at purchase)
  // ========================================

  /**
   * @snapshot Price at time of purchase
   * @immutable Never updated after order creation
   */
  @Column({ name: 'price_at_purchase', type: 'decimal', precision: 12, scale: 2 })
  priceAtPurchase!: number;

  @Column({ type: 'smallint', default: 1 })
  quantity!: number;

  @Column({ name: 'currency', type: 'varchar', length: 3, default: 'USD' })
  currency!: string;

  /**
   * @snapshot Artwork title at purchase time
   * @immutable Preserves what customer saw when buying
   */
  @Column({ name: 'artwork_title', type: 'varchar', length: 500 })
  artworkTitle!: string;

  /**
   * @snapshot Artwork image at purchase time
   */
  @Column({ name: 'artwork_image_url', type: 'varchar', length: 1024, nullable: true })
  artworkImageUrl?: string | null;

  /**
   * @snapshot Artwork description at purchase time
   */
  @Column({ name: 'artwork_description', type: 'text', nullable: true })
  artworkDescription?: string | null;

  // Payout tracking
  @Column({ name: 'platform_fee', type: 'decimal', precision: 12, scale: 2, nullable: true })
  platformFee?: string | null;

  @Column({ name: 'seller_payout_amount', type: 'decimal', precision: 12, scale: 2, nullable: true })
  sellerPayoutAmount?: string | null;

  @Column({ name: 'payout_status', type: 'varchar', length: 50, default: 'PENDING' })
  payoutStatus!: string;

  @Column({ name: 'payout_at', type: 'timestamp', nullable: true })
  payoutAt?: Date | null;
}
```

## Migration

```sql
-- Remove cached fields from cart_items
ALTER TABLE cart_items
DROP COLUMN IF EXISTS artwork_title,
DROP COLUMN IF EXISTS artwork_image_url,
DROP COLUMN IF EXISTS price,
DROP COLUMN IF EXISTS is_available,
DROP COLUMN IF EXISTS availability_note;

-- Add comments to order_items
COMMENT ON COLUMN order_items.artwork_title IS 'IMMUTABLE snapshot - captured at purchase time';
COMMENT ON COLUMN order_items.price_at_purchase IS 'IMMUTABLE snapshot - captured at purchase time';
```

## API Changes

### Get Cart (with Fresh Artwork Data)

```typescript
async getCart(userId: string): Promise<CartResponse> {
  const cart = await this.cartRepo.findOne({ where: { userId } });
  const items = await this.cartItemRepo.find({ where: { cartId: cart.id } });

  // Batch fetch artwork data
  const artworkIds = items.map(i => i.artworkId);
  const artworks = await this.artworkClient.getArtworksByIds(artworkIds);

  return {
    ...cart,
    items: items.map(item => {
      const artwork = artworks.find(a => a.id === item.artworkId);
      return {
        ...item,
        artwork: {
          id: artwork.id,
          title: artwork.title,
          price: artwork.price,
          imageUrl: artwork.images?.[0]?.url,
          isAvailable: artwork.status === 'PUBLISHED' && artwork.quantity > 0,
        }
      };
    })
  };
}
```

---

**Status:** 📝 Ready for Implementation
**Effort:** 2-3 days
**Risk:** 🟡 Medium

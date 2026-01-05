# Payments Service - Entity Simplification Guide

## Service Overview

**Purpose:** Payment processing, invoicing, and financial transactions
**Port:** 3005
**Database:** PostgreSQL (payments_db)
**Dependencies:** identity-service, orders-service

## Current Entities

1. **PaymentTransaction** - All payment transactions
2. **Invoice** - Seller-created invoices
3. **InvoiceItem** - Invoice line items
4. **PaymentMethod** - Saved payment methods
5. **Payout** - Seller payouts

## Analysis Result

### ✅ Good News: Minimal Changes Needed

The payments-service entities are **already well-designed** for microservices:
- Cross-service references use ID strings only
- No TypeORM relationships across services
- Clear data ownership
- Good documentation

### Minor Improvements Only

**What we'll do:**
1. Add `@reference` documentation to all foreign keys
2. Clarify which fields are denormalized snapshots
3. Improve indexing for common queries
4. Document consistency models

---

## Simplified Entity Design

### Entity 1: PaymentTransaction ✅ (Documentation Only)

**Status:** Already well-designed, add documentation

**File:** `apps/payments-service/src/domain/entities/payment-transaction.entity.ts`

```typescript
import { AbstractEntity } from "@app/common";
import { PaymentProvider, TransactionStatus, TransactionType } from "@app/common/src/enums";
import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

/**
 * PaymentTransaction
 * Records all payment transactions (orders, invoices, refunds, payouts)
 *
 * @service payments-service
 * @ownership SOLE - This is the source of truth for all payment transactions
 */
@Entity({ name: 'payment_transactions' })
@Index(['orderId'])
@Index(['invoiceId'])
@Index(['userId', 'createdAt'])
@Index(['sellerId', 'createdAt'])
@Index(['status', 'provider'])
@Index(['type', 'status', 'createdAt'])
export class PaymentTransaction extends AbstractEntity {
  @PrimaryGeneratedColumn('uuid', { name: 'transaction_id' })
  id!: string;

  /**
   * Transaction type (PAYMENT, REFUND, PAYOUT)
   */
  @Column({
    type: 'enum',
    enum: TransactionType,
    comment: 'Type of transaction'
  })
  type!: TransactionType;

  /**
   * Transaction status (PENDING, SUCCEEDED, FAILED)
   */
  @Column({
    type: 'enum',
    enum: TransactionStatus,
    default: TransactionStatus.PENDING
  })
  status!: TransactionStatus;

  /**
   * Payment provider (STRIPE, PAYPAL)
   */
  @Column({
    type: 'enum',
    enum: PaymentProvider,
    comment: 'Payment provider used'
  })
  provider!: PaymentProvider;

  // ========================================
  // CROSS-SERVICE REFERENCES
  // ========================================

  /**
   * User who initiated transaction (buyer/payer)
   * @reference identity-service user.id
   * @fetchVia identityClient.getUserById(userId)
   */
  @Column({ name: 'user_id', type: 'uuid', comment: 'Buyer/Payer user ID' })
  userId!: string;

  /**
   * Seller receiving payment
   * @reference identity-service SellerProfile.profileId
   * @fetchVia identityClient.getSellerProfile(sellerId)
   */
  @Column({ name: 'seller_id', type: 'uuid', nullable: true, comment: 'Seller receiving payment' })
  sellerId?: string | null;

  /**
   * Associated order
   * @reference orders-service Order.orderId
   * @fetchVia ordersClient.getOrder(orderId)
   */
  @Column({ name: 'order_id', type: 'uuid', nullable: true })
  orderId?: string | null;

  /**
   * Associated invoice
   * @reference payments-service Invoice.invoiceId (same service)
   */
  @Column({ name: 'invoice_id', type: 'uuid', nullable: true })
  invoiceId?: string | null;

  // ========================================
  // AMOUNT DETAILS
  // ========================================

  /**
   * The gross amount of the transaction
   */
  @Column({ type: 'decimal', precision: 12, scale: 2 })
  amount!: number;

  /**
   * Currency code (ISO 4217)
   */
  @Column({ type: 'varchar', length: 3, default: 'USD' })
  currency!: string;

  /**
   * The fee collected by the platform
   */
  @Column({ name: 'platform_fee', type: 'decimal', precision: 12, scale: 2, nullable: true })
  platformFee?: number | null;

  /**
   * The net amount (amount - platform_fee)
   */
  @Column({ name: 'net_amount', type: 'decimal', precision: 12, scale: 2, nullable: true })
  netAmount?: number | null;

  // ========================================
  // PROVIDER-SPECIFIC IDs
  // ========================================

  @Column({ name: 'stripe_payment_intent_id', type: 'varchar', length: 255, nullable: true })
  stripePaymentIntentId?: string | null;

  @Column({ name: 'stripe_charge_id', type: 'varchar', length: 255, nullable: true })
  stripeChargeId?: string | null;

  @Column({ name: 'paypal_order_id', type: 'varchar', length: 255, nullable: true })
  paypalOrderId?: string | null;

  @Column({ name: 'paypal_capture_id', type: 'varchar', length: 255, nullable: true })
  paypalCaptureId?: string | null;

  // ========================================
  // PAYMENT METHOD
  // ========================================

  /**
   * Saved payment method used
   * @reference payments-service PaymentMethod.id (same service)
   */
  @Column({ name: 'payment_method_id', type: 'uuid', nullable: true })
  paymentMethodId?: string | null;

  @Column({ name: 'payment_method_type', type: 'varchar', length: 50, nullable: true })
  paymentMethodType?: string | null;

  @Column({ name: 'payment_method_last_four', type: 'varchar', length: 4, nullable: true })
  paymentMethodLastFour?: string | null;

  // ========================================
  // METADATA
  // ========================================

  @Column({ type: 'text', nullable: true })
  description?: string | null;

  @Column({ type: 'jsonb', nullable: true, comment: 'Additional metadata from provider' })
  metadata?: Record<string, any> | null;

  @Column({ name: 'failure_reason', type: 'text', nullable: true })
  failureReason?: string | null;

  @Column({ name: 'failure_code', type: 'varchar', length: 100, nullable: true })
  failureCode?: string | null;

  // ========================================
  // REFUND INFORMATION
  // ========================================

  @Column({ name: 'refund_amount', type: 'decimal', precision: 12, scale: 2, nullable: true })
  refundAmount?: number | null;

  @Column({ name: 'refund_reason', type: 'text', nullable: true })
  refundReason?: string | null;

  @Column({ name: 'refunded_at', type: 'timestamp', nullable: true })
  refundedAt?: Date | null;

  // ========================================
  // TIMESTAMPS
  // ========================================

  @Column({ name: 'processed_at', type: 'timestamp', nullable: true })
  processedAt?: Date | null;

  @Column({ name: 'completed_at', type: 'timestamp', nullable: true })
  completedAt?: Date | null;
}
```

**Key Changes:**
1. ✅ **ADDED** `@reference` documentation for all foreign keys
2. ✅ **ADDED** Index on `[type, status, createdAt]` for transaction reports
3. ✅ **ADDED** Index on `[sellerId, createdAt]` for seller earnings

---

### Entity 2: Invoice ✅ (Documentation Only)

**Status:** Already well-designed, add documentation

```typescript
import { AbstractEntity, InvoiceStatus } from "@app/common";
import { Column, Entity, Index, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { InvoiceItem } from "./invoice_items.entity";

/**
 * Invoice
 * Invoices sent by sellers to collectors for artwork purchases
 *
 * @service payments-service
 * @ownership SOLE - This is the source of truth for invoices
 */
@Entity({ name: 'invoices' })
@Index(['sellerId', 'status'])
@Index(['collectorId', 'status'])
@Index(['status', 'dueDate'])
@Index(['orderId'], { unique: true, sparse: true })
export class Invoice extends AbstractEntity {
  @PrimaryGeneratedColumn('uuid', { name: 'invoice_id' })
  id!: string;

  // ========================================
  // CROSS-SERVICE REFERENCES
  // ========================================

  /**
   * Seller who created this invoice
   * @reference identity-service SellerProfile.profileId
   * @fetchVia identityClient.getSellerProfile(sellerId)
   */
  @Column({ name: 'seller_id', type: 'uuid' })
  sellerId!: string;

  /**
   * Collector/buyer receiving invoice
   * @reference identity-service user.id
   * @fetchVia identityClient.getUserById(collectorId)
   */
  @Column({ name: 'collector_id', type: 'uuid', nullable: true })
  collectorId?: string | null;

  /**
   * Customer email for delivery (if not a registered user)
   */
  @Column({ name: 'customer_email', type: 'varchar', length: 320, nullable: true })
  customerEmail?: string | null;

  /**
   * Related order (if invoice generated from order)
   * @reference orders-service Order.orderId
   * @fetchVia ordersClient.getOrder(orderId)
   */
  @Column({ name: 'order_id', type: 'uuid', nullable: true })
  orderId?: string | null;

  // ========================================
  // INVOICE DETAILS
  // ========================================

  @Column({ name: 'invoice_number', type: 'varchar', length: 50, unique: true, nullable: true })
  invoiceNumber?: string | null;

  @Column({ type: 'enum', enum: InvoiceStatus, default: InvoiceStatus.DRAFT })
  status!: InvoiceStatus;

  @Column({ name: 'subtotal', type: 'decimal', precision: 12, scale: 2, default: 0 })
  subtotal!: number;

  @Column({ name: 'tax_amount', type: 'decimal', precision: 12, scale: 2, default: 0 })
  taxAmount!: number;

  @Column({ name: 'discount_amount', type: 'decimal', precision: 12, scale: 2, default: 0 })
  discountAmount!: number;

  @Column({ name: 'total_amount', type: 'decimal', precision: 12, scale: 2, default: 0 })
  totalAmount!: number;

  @Column({ type: 'varchar', length: 3, default: 'USD' })
  currency!: string;

  // ========================================
  // PAYMENT TRACKING
  // ========================================

  /**
   * Payment transaction that paid this invoice
   * @reference payments-service PaymentTransaction.id (same service)
   */
  @Column({ name: 'payment_transaction_id', type: 'uuid', nullable: true })
  paymentTransactionId?: string | null;

  @Column({ name: 'paid_at', type: 'timestamp', nullable: true })
  paidAt?: Date | null;

  @Column({ name: 'issue_date', type: 'timestamp', nullable: true })
  issueDate?: Date | null;

  @Column({ name: 'due_date', type: 'timestamp', nullable: true })
  dueDate?: Date | null;

  @Column({ type: 'text', nullable: true })
  notes?: string | null;

  @Column({ name: 'terms_and_conditions', type: 'text', nullable: true })
  termsAndConditions?: string | null;

  @Column({ name: 'sent_at', type: 'timestamp', nullable: true })
  sentAt?: Date | null;

  @Column({ name: 'cancelled_at', type: 'timestamp', nullable: true })
  cancelledAt?: Date | null;

  // ========================================
  // RELATIONSHIPS (SAME SERVICE)
  // ========================================

  /**
   * Invoice line items
   * @relationship One-to-many within same service (OK to use TypeORM)
   */
  @OneToMany(() => InvoiceItem, (item) => item.invoice, { cascade: true })
  items?: InvoiceItem[];
}
```

**Key Changes:**
1. ✅ **ADDED** `@reference` documentation
2. ✅ **ADDED** Unique sparse index on `orderId` (invoices can exist without orders)
3. ✅ **IMPROVED** Service ownership documentation

---

### Entity 3: InvoiceItem ✅ (No Changes)

**Status:** Already well-designed

```typescript
import { AbstractEntity } from "@app/common";
import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Invoice } from "./invoices.entity";

/**
 * InvoiceItem
 * Line items within an invoice
 *
 * @service payments-service
 * @ownership SOLE
 */
@Entity({ name: 'invoice_items' })
@Index(['invoiceId'])
export class InvoiceItem extends AbstractEntity {
  @PrimaryGeneratedColumn('uuid', { name: 'invoice_item_id' })
  id!: string;

  /**
   * Parent invoice
   * @reference payments-service Invoice.id (same service)
   */
  @Column({ name: 'invoice_id', type: 'uuid' })
  invoiceId!: string;

  /**
   * Item description (e.g., "Artwork: Sunset Painting")
   */
  @Column({ type: 'varchar', length: 500 })
  description!: string;

  /**
   * Quantity of this item
   */
  @Column({ type: 'int', default: 1 })
  quantity!: number;

  /**
   * Unit price
   */
  @Column({ name: 'unit_price', type: 'decimal', precision: 12, scale: 2 })
  unitPrice!: number;

  /**
   * Total price (quantity * unit_price)
   */
  @Column({ name: 'total_price', type: 'decimal', precision: 12, scale: 2 })
  totalPrice!: number;

  /**
   * Optional: Related artwork (if invoice is for artwork sale)
   * @reference artwork-service Artwork.id
   * @nullable Invoice items can be for services, not just artworks
   */
  @Column({ name: 'artwork_id', type: 'uuid', nullable: true })
  artworkId?: string | null;

  /**
   * Optional: Custom metadata
   */
  @Column({ type: 'jsonb', nullable: true })
  metadata?: Record<string, any> | null;

  /**
   * TypeORM relationship (same service - OK)
   */
  @ManyToOne(() => Invoice, (invoice) => invoice.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'invoice_id' })
  invoice?: Invoice;
}
```

---

### Entity 4: PaymentMethod ✅ (No Changes)

**Status:** Already well-designed

```typescript
import { AbstractEntity } from "@app/common";
import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

/**
 * PaymentMethod
 * Saved payment methods for users
 *
 * @service payments-service
 * @ownership SOLE
 */
@Entity({ name: 'payment_methods' })
@Index(['userId'])
@Index(['userId', 'isDefault'])
export class PaymentMethod extends AbstractEntity {
  @PrimaryGeneratedColumn('uuid', { name: 'payment_method_id' })
  id!: string;

  /**
   * User who owns this payment method
   * @reference identity-service user.id
   * @fetchVia identityClient.getUserById(userId)
   */
  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  /**
   * Payment method type (card, bank_account, paypal)
   */
  @Column({ name: 'payment_method_type', type: 'varchar', length: 50 })
  paymentMethodType!: string;

  /**
   * Stripe payment method ID
   */
  @Column({ name: 'stripe_payment_method_id', type: 'varchar', length: 255, nullable: true })
  stripePaymentMethodId?: string | null;

  /**
   * PayPal billing agreement ID
   */
  @Column({ name: 'paypal_billing_agreement_id', type: 'varchar', length: 255, nullable: true })
  paypalBillingAgreementId?: string | null;

  /**
   * Last 4 digits of card/account
   */
  @Column({ name: 'last_four', type: 'varchar', length: 4, nullable: true })
  lastFour?: string | null;

  /**
   * Card brand (Visa, Mastercard, etc.)
   */
  @Column({ name: 'brand', type: 'varchar', length: 50, nullable: true })
  brand?: string | null;

  /**
   * Expiration month (1-12)
   */
  @Column({ name: 'exp_month', type: 'smallint', nullable: true })
  expMonth?: number | null;

  /**
   * Expiration year (4 digits)
   */
  @Column({ name: 'exp_year', type: 'smallint', nullable: true })
  expYear?: number | null;

  /**
   * Is this the default payment method?
   */
  @Column({ name: 'is_default', type: 'boolean', default: false })
  isDefault!: boolean;

  /**
   * Is this payment method active?
   */
  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  /**
   * Additional metadata from provider
   */
  @Column({ type: 'jsonb', nullable: true })
  metadata?: Record<string, any> | null;
}
```

---

### Entity 5: Payout ✅ (No Changes)

**Status:** Already well-designed

```typescript
import { AbstractEntity } from "@app/common";
import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

/**
 * Payout
 * Tracks payouts to sellers
 *
 * @service payments-service
 * @ownership SOLE
 */
@Entity({ name: 'payouts' })
@Index(['sellerId', 'status'])
@Index(['status', 'scheduledAt'])
export class Payout extends AbstractEntity {
  @PrimaryGeneratedColumn('uuid', { name: 'payout_id' })
  id!: string;

  /**
   * Seller receiving payout
   * @reference identity-service SellerProfile.profileId
   * @fetchVia identityClient.getSellerProfile(sellerId)
   */
  @Column({ name: 'seller_id', type: 'uuid' })
  sellerId!: string;

  /**
   * Payout amount
   */
  @Column({ name: 'amount', type: 'decimal', precision: 12, scale: 2 })
  amount!: number;

  /**
   * Currency
   */
  @Column({ type: 'varchar', length: 3, default: 'USD' })
  currency!: string;

  /**
   * Payout status (PENDING, PROCESSING, COMPLETED, FAILED)
   */
  @Column({ name: 'status', type: 'varchar', length: 50, default: 'PENDING' })
  status!: string;

  /**
   * Payment provider used for payout
   */
  @Column({ name: 'provider', type: 'varchar', length: 50 })
  provider!: string;

  /**
   * Provider-specific payout ID
   */
  @Column({ name: 'provider_payout_id', type: 'varchar', length: 255, nullable: true })
  providerPayoutId?: string | null;

  /**
   * When payout is scheduled
   */
  @Column({ name: 'scheduled_at', type: 'timestamp' })
  scheduledAt!: Date;

  /**
   * When payout was completed
   */
  @Column({ name: 'completed_at', type: 'timestamp', nullable: true })
  completedAt?: Date | null;

  /**
   * Failure reason if failed
   */
  @Column({ name: 'failure_reason', type: 'text', nullable: true })
  failureReason?: string | null;

  /**
   * Optional notes
   */
  @Column({ type: 'text', nullable: true })
  notes?: string | null;
}
```

---

## Migration Steps

### Step 1: Add Documentation (No Schema Changes)

```sql
-- Add comments to foreign key columns
COMMENT ON COLUMN payment_transactions.user_id IS
'@reference identity-service user.id - Buyer/payer';

COMMENT ON COLUMN payment_transactions.seller_id IS
'@reference identity-service SellerProfile.profileId - Seller receiving payment';

COMMENT ON COLUMN payment_transactions.order_id IS
'@reference orders-service Order.orderId - Associated order';

COMMENT ON COLUMN invoices.seller_id IS
'@reference identity-service SellerProfile.profileId';

COMMENT ON COLUMN invoices.collector_id IS
'@reference identity-service user.id';

COMMENT ON COLUMN invoices.order_id IS
'@reference orders-service Order.orderId';

COMMENT ON COLUMN payment_methods.user_id IS
'@reference identity-service user.id';

COMMENT ON COLUMN payouts.seller_id IS
'@reference identity-service SellerProfile.profileId';
```

### Step 2: Add Indexes (Safe - No Downtime)

```sql
-- Add index for transaction reports by type and status
CREATE INDEX CONCURRENTLY idx_payment_transactions_type_status_created
ON payment_transactions(type, status, created_at);

-- Add index for seller earnings queries
CREATE INDEX CONCURRENTLY idx_payment_transactions_seller_created
ON payment_transactions(seller_id, created_at)
WHERE seller_id IS NOT NULL;

-- Add unique sparse index for order-invoice relationship
CREATE UNIQUE INDEX CONCURRENTLY idx_invoices_order_id
ON invoices(order_id)
WHERE order_id IS NOT NULL;
```

---

## API Endpoints (No Changes Needed)

The existing API endpoints are well-designed:

```typescript
// Payment transactions
POST   /api/v1/transactions
GET    /api/v1/transactions/:id
GET    /api/v1/transactions/user/:userId
GET    /api/v1/transactions/order/:orderId

// Invoices
POST   /api/v1/invoices
GET    /api/v1/invoices/:id
GET    /api/v1/invoices/seller/:sellerId
PUT    /api/v1/invoices/:id
DELETE /api/v1/invoices/:id

// Payment methods
POST   /api/v1/payment-methods
GET    /api/v1/payment-methods/user/:userId
DELETE /api/v1/payment-methods/:id

// Payouts
POST   /api/v1/payouts
GET    /api/v1/payouts/seller/:sellerId
GET    /api/v1/payouts/:id
```

---

## Service Layer (Minimal Changes)

### Add Cross-Service Validation

```typescript
// apps/payments-service/src/application/services/payment-transaction.service.ts

@Injectable()
export class PaymentTransactionService {
  constructor(
    @InjectRepository(PaymentTransaction)
    private readonly transactionRepo: Repository<PaymentTransaction>,
    private readonly identityClient: IdentityClient,
    private readonly ordersClient: OrdersClient,
  ) {}

  async create(data: CreatePaymentTransactionDto): Promise<PaymentTransaction> {
    // Validate cross-service references
    const user = await this.identityClient.getUserById(data.userId);
    if (!user) {
      throw new Error('User not found');
    }

    if (data.sellerId) {
      const seller = await this.identityClient.getSellerProfile(data.sellerId);
      if (!seller) {
        throw new Error('Seller not found');
      }
    }

    if (data.orderId) {
      const order = await this.ordersClient.getOrder(data.orderId);
      if (!order) {
        throw new Error('Order not found');
      }
    }

    // Create transaction
    return await this.transactionRepo.save(data);
  }
}
```

---

## Testing Checklist

### Unit Tests
- [ ] PaymentTransaction entity validation
- [ ] Invoice entity validation
- [ ] InvoiceItem total calculation
- [ ] PaymentMethod validation

### Integration Tests
- [ ] Create payment transaction → verify in DB
- [ ] Create invoice → verify items linked correctly
- [ ] Mark invoice as paid → verify payment transaction linked
- [ ] Cross-service validation (user exists, order exists)

### Performance Tests
- [ ] Get user transactions < 200ms (95th percentile)
- [ ] Get seller invoices < 200ms (95th percentile)
- [ ] Create payment transaction < 100ms (95th percentile)

### Migration Tests
- [ ] Run index creation on test DB
- [ ] Verify query performance improves
- [ ] Verify no data changes

---

## Summary

### What Changed
- ✅ **ADDED** `@reference` documentation to all foreign keys
- ✅ **ADDED** 3 new indexes for better query performance
- ✅ **IMPROVED** Service ownership documentation
- ✅ **ADDED** Cross-service validation in service layer

### What Stayed the Same
- All entity structures
- All API endpoints
- All business logic
- All data

### Benefits
- **Better Documentation** - Clear cross-service references
- **Improved Performance** - Better indexes for common queries
- **Validation** - Explicit validation of cross-service references
- **Maintainability** - Future developers understand the architecture

### Effort Required
- **Migration:** 1-2 days (mostly documentation, minimal risk)
- **Testing:** 1 day
- **Total:** 2-3 days

---

**Status:** ✅ Ready for Implementation
**Effort:** 2-3 days
**Risk:** 🟢 Low (no schema changes, only documentation and indexes)
**Priority:** 🟡 Medium (not blocking other services)

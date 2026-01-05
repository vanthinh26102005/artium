# Cross-Service Reference Guide

## Overview

This document provides a master reference of all cross-service foreign key relationships in the simplified architecture. Use this as a lookup table when working with entities that reference data in other services.

## Reference Notation

```typescript
/**
 * @reference {source-service} {EntityName}.{fieldName}
 * @fetchVia {apiClient}.{methodName}()
 */
@Column({ name: '{column}', type: 'uuid' })
{propertyName}!: string;
```

## Core Entity Ownership

| Entity | Owned By | Primary Key | Description |
|--------|----------|-------------|-------------|
| `User` | identity-service | `user_id` | User accounts |
| `SellerProfile` | identity-service | `profile_id` | Seller profiles |
| `Artwork` | artwork-service | `id` | Artworks |
| `ArtworkLike` | artwork-service | `like_id` | Artwork likes |
| `ArtworkComment` | artwork-service | `comment_id` | Artwork comments |
| `Order` | orders-service | `order_id` | Customer orders |
| `OrderItem` | orders-service | `order_item_id` | Order line items |
| `PaymentTransaction` | payments-service | `transaction_id` | Payments |
| `Moment` | community-service | `moment_id` | User moments |
| `Moodboard` | community-service | `moodboard_id` | Moodboards |
| `Follower` | community-service | `(following_user_id, followed_user_id)` | Follow relationships |
| `Contact` | crm-service | `contact_id` | CRM contacts |
| `Event` | events-service | `event_id` | Events |
| `Conversation` | messaging-service | `id` | Conversations |
| `Message` | messaging-service | `id` | Messages |
| `NotificationHistory` | notifications-service | `id` | Notifications |

## Cross-Service Relationships by Source Entity

### From: identity-service

**Entity: User**
- No outbound references (leaf entity)

**Entity: SellerProfile**
- → `identity-service.user.id` (same service, OK for TypeORM)

---

### From: artwork-service

**Entity: Artwork**
```typescript
// ✅ Cross-service reference
@Column({ name: 'seller_id', type: 'uuid' })
sellerId!: string;
// @reference identity-service SellerProfile.profileId
// @fetchVia identityClient.getSellerProfile(sellerId)
```

**Entity: ArtworkLike**
```typescript
// ✅ Cross-service reference
@Column({ name: 'user_id', type: 'uuid' })
userId!: string;
// @reference identity-service user.id
// @fetchVia identityClient.getUserById(userId)

// ✅ Same-service reference (OK for TypeORM)
@Column({ name: 'artwork_id', type: 'uuid' })
artworkId!: string;
// @reference artwork-service Artwork.id

// ✅ Denormalized from Artwork.sellerId
@Column({ name: 'seller_id', type: 'uuid' })
sellerId!: string;
// @reference identity-service SellerProfile.profileId
```

**Entity: ArtworkComment**
```typescript
// ✅ Cross-service reference
@Column({ name: 'user_id', type: 'uuid' })
userId!: string;
// @reference identity-service user.id

// ✅ Same-service reference
@Column({ name: 'artwork_id', type: 'uuid' })
artworkId!: string;
// @reference artwork-service Artwork.id

// ✅ Denormalized
@Column({ name: 'seller_id', type: 'uuid' })
sellerId!: string;
// @reference identity-service SellerProfile.profileId
```

---

### From: orders-service

**Entity: Order**
```typescript
// ✅ Cross-service reference
@Column({ name: 'collector_id', type: 'uuid' })
collectorId!: string;
// @reference identity-service user.id
// @fetchVia identityClient.getUserById(collectorId)

// ✅ Cross-service reference
@Column({ name: 'payment_transaction_id', type: 'uuid', nullable: true })
paymentTransactionId?: string | null;
// @reference payments-service PaymentTransaction.id
// @fetchVia paymentsClient.getTransaction(paymentTransactionId)
```

**Entity: OrderItem**
```typescript
// ✅ Same-service reference
@Column({ name: 'order_id', type: 'uuid' })
orderId!: string;
// @reference orders-service Order.id

// ✅ Cross-service reference
@Column({ name: 'artwork_id', type: 'uuid' })
artworkId!: string;
// @reference artwork-service Artwork.id
// @note Snapshot data stored in entity, no need to fetch

// ✅ Cross-service reference (denormalized)
@Column({ name: 'seller_id', type: 'uuid' })
sellerId!: string;
// @reference identity-service SellerProfile.profileId
```

**Entity: CartItem**
```typescript
// ✅ Same-service reference
@Column({ name: 'cart_id', type: 'uuid' })
cartId!: string;
// @reference orders-service ShoppingCart.id

// ✅ Cross-service reference
@Column({ name: 'artwork_id', type: 'uuid' })
artworkId!: string;
// @reference artwork-service Artwork.id
// @fetchVia artworkClient.getArtwork(artworkId)

// ✅ Cross-service reference
@Column({ name: 'seller_id', type: 'uuid' })
sellerId!: string;
// @reference identity-service SellerProfile.profileId
```

**Entity: ShoppingCart**
```typescript
// ✅ Cross-service reference
@Column({ name: 'user_id', type: 'uuid', unique: true })
userId!: string;
// @reference identity-service user.id
```

---

### From: payments-service

**Entity: PaymentTransaction**
```typescript
// ✅ Cross-service reference
@Column({ name: 'user_id', type: 'uuid' })
userId!: string;
// @reference identity-service user.id
// @fetchVia identityClient.getUserById(userId)

// ✅ Cross-service reference
@Column({ name: 'seller_id', type: 'uuid', nullable: true })
sellerId?: string | null;
// @reference identity-service SellerProfile.profileId

// ✅ Cross-service reference
@Column({ name: 'order_id', type: 'uuid', nullable: true })
orderId?: string | null;
// @reference orders-service Order.id

// ✅ Cross-service reference
@Column({ name: 'invoice_id', type: 'uuid', nullable: true })
invoiceId?: string | null;
// @reference payments-service Invoice.id (same service)
```

**Entity: Invoice**
```typescript
// ✅ Cross-service reference
@Column({ name: 'seller_id', type: 'uuid' })
sellerId!: string;
// @reference identity-service SellerProfile.profileId

// ✅ Cross-service reference
@Column({ name: 'collector_id', type: 'uuid', nullable: true })
collectorId?: string | null;
// @reference identity-service user.id

// ✅ Cross-service reference
@Column({ name: 'order_id', type: 'uuid', nullable: true })
orderId?: string | null;
// @reference orders-service Order.id
```

---

### From: community-service

**Entity: Moment**
```typescript
// ✅ Cross-service reference
@Column({ name: 'user_id', type: 'uuid' })
userId!: string;
// @reference identity-service user.id
// @fetchVia identityClient.getUserById(userId)
```

**Entity: MomentTaggedArtwork** (new junction table)
```typescript
// ✅ Same-service reference
@PrimaryColumn('uuid')
momentId!: string;
// @reference community-service Moment.id

// ✅ Cross-service reference
@PrimaryColumn('uuid')
artworkId!: string;
// @reference artwork-service Artwork.id
// @fetchVia artworkClient.getArtwork(artworkId)
```

**Entity: Moodboard**
```typescript
// ✅ Cross-service reference
@Column({ name: 'user_id', type: 'uuid' })
userId!: string;
// @reference identity-service user.id
```

**Entity: MoodboardArtwork**
```typescript
// ✅ Same-service reference
@PrimaryColumn('uuid')
moodboardId!: string;
// @reference community-service Moodboard.id

// ✅ Cross-service reference
@PrimaryColumn('uuid')
artworkId!: string;
// @reference artwork-service Artwork.id

// ✅ Denormalized (for query performance)
@Column({ name: 'artwork_seller_id', type: 'uuid', nullable: true })
artworkSellerId?: string | null;
// @reference identity-service SellerProfile.profileId
```

**Entity: Like** (after removing ARTWORK type)
```typescript
// ✅ Cross-service reference
@Column({ name: 'user_id', type: 'uuid' })
userId!: string;
// @reference identity-service user.id

// ✅ Polymorphic reference (WITHIN community-service only)
@Column({ name: 'likeable_id', type: 'uuid' })
likeableId!: string;
// @reference Depends on likeableType:
//   - MOMENT → community-service Moment.id
//   - MOODBOARD → community-service Moodboard.id
//   - COMMENT → community-service Comment.id
//   - TESTIMONIAL → community-service Testimonial.id
// Note: ARTWORK removed (moved to artwork-service)
```

**Entity: Follower**
```typescript
// ✅ Cross-service reference
@PrimaryColumn('uuid', { name: 'following_user_id' })
followingUserId!: string;
// @reference identity-service user.id

// ✅ Cross-service reference
@PrimaryColumn({ name: 'followed_user_id', type: 'uuid' })
followedUserId!: string;
// @reference identity-service user.id
```

---

### From: crm-service

**Entity: Contact**
```typescript
// ✅ Cross-service reference
@Column({ name: 'seller_id', type: 'uuid' })
sellerId!: string;
// @reference identity-service SellerProfile.profileId
```

**Entity: PrivateView**
```typescript
// ✅ Cross-service reference
@Column({ name: 'seller_id', type: 'uuid' })
sellerId!: string;
// @reference identity-service SellerProfile.profileId
```

**Entity: PrivateViewArtwork**
```typescript
// ✅ Same-service reference
@Column({ name: 'view_id', type: 'uuid' })
viewId!: string;
// @reference crm-service PrivateView.id

// ✅ Cross-service reference
@Column({ name: 'artwork_id', type: 'uuid' })
artworkId!: string;
// @reference artwork-service Artwork.id
```

---

### From: events-service

**Entity: Event**
```typescript
// ✅ Cross-service reference
@Column({ name: 'creator_id', type: 'uuid' })
creatorId!: string;
// @reference identity-service SellerProfile.profileId
// @fetchVia identityClient.getSellerProfile(creatorId)
```

**Entity: EventAttendee**
```typescript
// ✅ Same-service reference
@Column({ name: 'event_id', type: 'uuid' })
eventId!: string;
// @reference events-service Event.id

// ✅ Cross-service reference
@Column({ name: 'user_id', type: 'uuid', nullable: true })
userId?: string | null;
// @reference identity-service user.id
```

**Entity: EventArtwork** (new junction table)
```typescript
// ✅ Same-service reference
@PrimaryColumn('uuid')
eventId!: string;
// @reference events-service Event.id

// ✅ Cross-service reference
@PrimaryColumn('uuid')
artworkId!: string;
// @reference artwork-service Artwork.id
```

---

### From: messaging-service

**Entity: Conversation**
```typescript
// ✅ Cross-service reference
@Column({ nullable: true })
createdBy: string;
// @reference identity-service user.id

// ✅ Polymorphic cross-service reference
@Column({ nullable: true })
relatedEntityId: string;
// @reference Depends on relatedEntityType:
//   - EVENT → events-service Event.id
//   - ARTWORK → artwork-service Artwork.id
```

**Entity: ConversationParticipant**
```typescript
// ✅ Same-service reference
@Column({ name: 'conversation_id', type: 'uuid' })
conversationId!: string;
// @reference messaging-service Conversation.id

// ✅ Cross-service reference
@Column({ name: 'user_id', type: 'uuid' })
userId!: string;
// @reference identity-service user.id
```

**Entity: Message**
```typescript
// ✅ Same-service reference
@Column()
conversationId: string;
// @reference messaging-service Conversation.id

// ✅ Cross-service reference
@Column()
senderId: string;
// @reference identity-service user.id
```

---

### From: notifications-service

**Entity: NotificationHistory**
```typescript
// ✅ Cross-service reference
@Column({ name: 'user_id', type: 'uuid' })
userId!: string;
// @reference identity-service user.id
// @fetchVia identityClient.getUserById(userId)
```

---

## API Client Method Reference

### IdentityClient

```typescript
// Get user by ID
identityClient.getUserById(userId: string): Promise<User>

// Get seller profile
identityClient.getSellerProfile(sellerId: string): Promise<SellerProfile>

// Get seller stats (computed)
identityClient.getSellerStats(sellerId: string): Promise<SellerStats>
```

### ArtworkClient

```typescript
// Get single artwork
artworkClient.getArtwork(artworkId: string): Promise<Artwork>

// Get multiple artworks (batch)
artworkClient.getArtworksByIds(artworkIds: string[]): Promise<Artwork[]>

// Get artworks by seller
artworkClient.getArtworksBySeller(sellerId: string, options?: QueryOptions): Promise<Artwork[]>

// Like artwork
artworkClient.likeArtwork(artworkId: string, userId: string): Promise<ArtworkLike>

// Get artwork likes
artworkClient.getArtworkLikes(artworkId: string, options?: QueryOptions): Promise<ArtworkLike[]>

// Comment on artwork
artworkClient.createComment(artworkId: string, data: CreateCommentDto): Promise<ArtworkComment>

// Get artwork comments
artworkClient.getArtworkComments(artworkId: string, options?: QueryOptions): Promise<ArtworkComment[]>
```

### OrdersClient

```typescript
// Get order by ID
ordersClient.getOrder(orderId: string): Promise<Order>

// Get user's cart
ordersClient.getCart(userId: string): Promise<Cart>

// Get order items
ordersClient.getOrderItems(orderId: string): Promise<OrderItem[]>
```

### PaymentsClient

```typescript
// Get payment transaction
paymentsClient.getTransaction(transactionId: string): Promise<PaymentTransaction>

// Get invoice
paymentsClient.getInvoice(invoiceId: string): Promise<Invoice>
```

### CommunityClient

```typescript
// Get follower count
communityClient.getFollowerCount(userId: string): Promise<number>

// Get moment by ID
communityClient.getMoment(momentId: string): Promise<Moment>

// Get moodboard by ID
communityClient.getMoodboard(moodboardId: string): Promise<Moodboard>
```

---

## Denormalization Map

This table shows where foreign data is denormalized for query performance:

| Entity | Denormalized Field | Source | Consistency Model | Update Trigger |
|--------|-------------------|--------|-------------------|----------------|
| `ArtworkLike` | `sellerId` | `Artwork.sellerId` | STRONG | On like creation |
| `ArtworkComment` | `sellerId` | `Artwork.sellerId` | STRONG | On comment creation |
| `OrderItem` | `artworkTitle` | `Artwork.title` | IMMUTABLE | On order creation (snapshot) |
| `OrderItem` | `artworkImageUrl` | `Artwork.images[0].url` | IMMUTABLE | On order creation (snapshot) |
| `OrderItem` | `sellerId` | `Artwork.sellerId` | IMMUTABLE | On order creation (snapshot) |
| `MoodboardArtwork` | `artworkSellerId` | `Artwork.sellerId` | EVENTUAL | On artwork add to moodboard |
| `MoodboardArtwork` | `artworkTitle` | `Artwork.title` | EVENTUAL | On artwork add to moodboard |
| `MoodboardArtwork` | `artworkImageUrl` | `Artwork.images[0].url` | EVENTUAL | On artwork add to moodboard |
| `MoodboardArtwork` | `artworkPrice` | `Artwork.price` | EVENTUAL | On artwork add to moodboard |

---

## Validation Rules

### Foreign Key Validation

**When creating/updating entities with cross-service references:**

1. **Required Fields:** Always validate existence via API call
```typescript
// Before creating ArtworkLike
const artwork = await artworkClient.getArtwork(artworkId);
if (!artwork) throw new Error('Artwork not found');

const user = await identityClient.getUserById(userId);
if (!user) throw new Error('User not found');
```

2. **Optional Fields:** Log warning if reference is invalid, don't block operation
```typescript
// When loading Order with optional paymentTransactionId
if (order.paymentTransactionId) {
  try {
    const transaction = await paymentsClient.getTransaction(order.paymentTransactionId);
  } catch (err) {
    logger.warn(`Payment transaction ${order.paymentTransactionId} not found for order ${order.id}`);
  }
}
```

3. **Bulk Operations:** Batch validate to reduce HTTP calls
```typescript
// When loading multiple OrderItems
const artworkIds = orderItems.map(item => item.artworkId);
const artworks = await artworkClient.getArtworksByIds(artworkIds);
const artworkMap = new Map(artworks.map(a => [a.id, a]));

for (const item of orderItems) {
  if (!artworkMap.has(item.artworkId)) {
    logger.warn(`Artwork ${item.artworkId} not found for order item ${item.id}`);
  }
}
```

---

## Summary

- **Total Cross-Service References:** ~30
- **Services with Most References:** orders-service (4 outbound), identity-service (0 outbound, most inbound)
- **Most Referenced Entity:** `User` (referenced by all services)
- **Second Most Referenced:** `Artwork` (referenced by 5 services)
- **Denormalized Fields:** 9 (all documented with consistency model)

**Key Takeaway:** Always use API clients to fetch cross-service data. Never use TypeORM relationships across service boundaries.

---

**Last Updated:** 2026-01-05
**Status:** ✅ Complete Reference Guide

# Identity Service - Entity Simplification Guide

## Service Overview

**Purpose:** User authentication, authorization, and seller profile management
**Port:** 3001
**Database:** PostgreSQL (identity_db)
**Dependencies:** None (foundational service)

## Current Entities

1. **User** - User accounts
2. **SellerProfile** - Extended profiles for sellers
3. **SellerWebsite** - Portfolio links for sellers
4. **RefreshToken** - JWT refresh tokens

## Problems Identified

### Problem 1: Denormalized Counters in SellerProfile

**Current State:**
```typescript
class SellerProfile {
  artworkCount: number;        // From artwork-service
  soldArtworkCount: number;    // From artwork-service + orders-service
  followerCount: number;        // From community-service
  reviewCount: number;          // From community-service (testimonials)
  totalSales: string;           // From orders-service
}
```

**Issues:**
- These counters are owned by other services
- No clear synchronization mechanism
- High risk of drift
- Cross-service coupling

### Problem 2: TypeORM Relationship Between User and SellerProfile

**Current State:**
```typescript
class SellerProfile {
  @OneToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user?: User;
}
```

**Issues:**
- While both entities are in same service, this relationship is optional
- `user` field is never used in queries (we just need userId)
- Adds unnecessary join overhead

## Simplified Entity Design

### Entity 1: User ✅ (Minimal Changes)

**Status:** Keep mostly as-is, small cleanup

**File:** `apps/identity-service/src/domain/entities/user.entity.ts`

```typescript
import { AbstractEntity, UserRole } from "@app/common";
import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

/**
 * User
 * Core user accounts for authentication and platform access
 *
 * @service identity-service
 * @ownership SOLE - This is the source of truth for user data
 */
@Entity({ name: 'users' })
@Index(['email'], { unique: true })
@Index(['googleId'], { unique: true, sparse: true })
@Index(['isActive', 'createdAt'])
export class User extends AbstractEntity {
  /**
   * Primary unique identifier
   */
  @PrimaryGeneratedColumn('uuid', { name: "user_id" })
  id!: string;

  /**
   * User's email address for login
   */
  @Column({ type: 'varchar', length: 320, unique: true })
  email!: string;

  /**
   * Hashed password (nullable for OAuth-only users)
   */
  @Column({ name: 'password', type: 'varchar', nullable: true })
  password?: string;

  /**
   * User's full display name
   */
  @Column({ type: 'varchar', length: 255, nullable: true })
  fullName?: string;

  /**
   * Profile avatar image URL
   */
  @Column({ name: 'avatar_url', type: 'varchar', length: 1024, nullable: true })
  avatarUrl?: string;

  /**
   * Google OAuth account identifier
   */
  @Column({ name: 'google_id', type: 'varchar', length: 255, nullable: true, unique: true })
  googleId?: string;

  /**
   * Email verification status
   */
  @Column({ name: 'is_email_verified', type: 'boolean', default: false })
  isEmailVerified!: boolean;

  /**
   * User's platform roles (ADMIN, SELLER, COLLECTOR)
   * Multiple roles allowed for users who both buy and sell
   */
  @Column({ type: 'enum', enum: UserRole, array: true, default: [UserRole.COLLECTOR] })
  roles!: UserRole[];

  /**
   * Stripe customer ID for payments
   * Used for buyer-side payment processing
   */
  @Column({ name: 'stripe_customer_id', type: 'varchar', length: 255, nullable: true })
  stripeCustomerId?: string;

  /**
   * Last successful login timestamp
   */
  @Column({ name: 'last_login', type: 'timestamp with time zone', nullable: true })
  lastLogin?: Date;

  /**
   * Account active status
   * False = soft deleted or suspended
   */
  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;
}
```

**Changes from Current:**
- ✅ Added service ownership documentation
- ✅ Improved field comments
- ✅ Added composite index `[isActive, createdAt]` for admin queries
- ✅ Fixed `googleId` length (was missing length, could cause issues)
- ✅ Added `sparse: true` to googleId index (allows multiple nulls)

**Migration:**
```sql
-- Add index for admin user list queries
CREATE INDEX idx_users_active_created ON users(is_active, created_at);

-- Update google_id column length if needed
ALTER TABLE users ALTER COLUMN google_id TYPE VARCHAR(255);

-- Add sparse unique index for google_id (if not exists)
DROP INDEX IF EXISTS users_google_id_key;
CREATE UNIQUE INDEX idx_users_google_id ON users(google_id) WHERE google_id IS NOT NULL;
```

---

### Entity 2: SellerProfile 🔄 (Significant Changes)

**Status:** Remove denormalized counters, clarify ownership

**File:** `apps/identity-service/src/domain/entities/seller_profiles.entity.ts`

```typescript
import { AbstractEntity, ProfileType } from "@app/common";
import { Column, Entity, Index, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { SellerWebsite } from "./seller_websites.entity";

/**
 * SellerProfile
 * Extended profile for users who sell artworks on the platform
 * Created when user upgrades to SELLER role
 *
 * @service identity-service
 * @ownership SOLE - This is the source of truth for seller profile data
 * @relationship One User can have zero or one SellerProfile
 */
@Entity({ name: 'seller_profiles' })
@Index(['slug'], { unique: true })
@Index(['userId'], { unique: true })
@Index(['displayName'])
@Index(['isActive', 'profileType', 'isVerified'])
@Index(['isFeatured', 'isActive'])
export class SellerProfile extends AbstractEntity {
  /**
   * Primary identifier
   */
  @PrimaryGeneratedColumn('uuid', { name: 'profile_id' })
  profileId!: string;

  /**
   * User who owns this profile
   * @reference identity-service user.id
   * @relationship One-to-one with User entity (same service)
   */
  @Column({ name: 'user_id', type: 'uuid', unique: true })
  userId!: string;

  /**
   * Profile type (INDIVIDUAL, GALLERY, INSTITUTION)
   */
  @Column({
    name: 'profile_type',
    type: 'enum',
    enum: ProfileType,
    default: ProfileType.INDIVIDUAL
  })
  profileType!: ProfileType;

  /**
   * Public display name
   */
  @Column({ name: 'display_name', type: 'varchar', length: 255 })
  displayName!: string;

  /**
   * URL-friendly unique slug
   * Used in public URLs: /gallery/{slug}
   */
  @Column({ type: 'varchar', length: 255, unique: true })
  slug!: string;

  /**
   * Artist/gallery biography (supports markdown)
   */
  @Column({ type: 'text', nullable: true })
  bio?: string | null;

  /**
   * Profile image URL
   */
  @Column({ name: 'profile_image_url', type: 'varchar', length: 1024, nullable: true })
  profileImageUrl?: string | null;

  /**
   * Cover/banner image URL
   */
  @Column({ name: 'cover_image_url', type: 'varchar', length: 1024, nullable: true })
  coverImageUrl?: string | null;

  /**
   * Primary website URL
   */
  @Column({ name: 'website_url', type: 'varchar', length: 1024, nullable: true })
  websiteUrl?: string | null;

  /**
   * Physical location (city, country format)
   */
  @Column({ type: 'varchar', length: 255, nullable: true })
  location?: string | null;

  // ========================================
  // PAYMENT INTEGRATION
  // ========================================

  /**
   * Stripe Connect account ID for receiving payments
   */
  @Column({ name: 'stripe_account_id', type: 'varchar', length: 255, nullable: true })
  stripeAccountId?: string | null;

  /**
   * PayPal merchant ID for receiving payments
   */
  @Column({ name: 'paypal_merchant_id', type: 'varchar', length: 255, nullable: true })
  paypalMerchantId?: string | null;

  /**
   * Stripe onboarding completion status
   */
  @Column({ name: 'stripe_onboarding_complete', type: 'boolean', default: false })
  stripeOnboardingComplete!: boolean;

  /**
   * PayPal onboarding completion status
   */
  @Column({ name: 'paypal_onboarding_complete', type: 'boolean', default: false })
  paypalOnboardingComplete!: boolean;

  // ========================================
  // SOCIAL MEDIA LINKS
  // ========================================

  @Column({ name: 'instagram_url', type: 'varchar', length: 1024, nullable: true })
  instagramUrl?: string | null;

  @Column({ name: 'facebook_url', type: 'varchar', length: 1024, nullable: true })
  facebookUrl?: string | null;

  @Column({ name: 'twitter_url', type: 'varchar', length: 1024, nullable: true })
  twitterUrl?: string | null;

  @Column({ name: 'linkedin_url', type: 'varchar', length: 1024, nullable: true })
  linkedinUrl?: string | null;

  // ========================================
  // BUSINESS INFORMATION
  // ========================================

  /**
   * Business registration number
   */
  @Column({ name: 'business_registration', type: 'varchar', length: 255, nullable: true })
  businessRegistration?: string | null;

  /**
   * Tax ID / VAT number
   */
  @Column({ name: 'tax_id', type: 'varchar', length: 255, nullable: true })
  taxId?: string | null;

  /**
   * Business address (JSONB for flexibility)
   */
  @Column({ name: 'business_address', type: 'jsonb', nullable: true })
  businessAddress?: {
    line1?: string;
    line2?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
  } | null;

  /**
   * Business phone number
   */
  @Column({ name: 'business_phone', type: 'varchar', length: 50, nullable: true })
  businessPhone?: string | null;

  // ========================================
  // STATUS & VERIFICATION
  // ========================================

  /**
   * Profile active status
   */
  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  /**
   * Verified by platform admins
   * Blue checkmark indicator
   */
  @Column({ name: 'is_verified', type: 'boolean', default: false })
  isVerified!: boolean;

  /**
   * Verification timestamp
   */
  @Column({ name: 'verified_at', type: 'timestamp', nullable: true })
  verifiedAt?: Date | null;

  /**
   * Featured seller status (curated by admins)
   */
  @Column({ name: 'is_featured', type: 'boolean', default: false })
  isFeatured!: boolean;

  // ========================================
  // METRICS (CORE BUSINESS METRICS ONLY)
  // ========================================

  /**
   * Total artworks sold (all time)
   *
   * @consistency-model EVENTUAL
   * @updated-by orders-service (when order status = FULFILLED)
   * @reconciliation Daily cron job via API call
   */
  @Column({ name: 'sold_artwork_count', type: 'int', default: 0 })
  soldArtworkCount!: number;

  /**
   * Total sales revenue (all time, in cents)
   *
   * @consistency-model EVENTUAL
   * @updated-by orders-service (when order status = FULFILLED)
   * @reconciliation Daily cron job via API call
   */
  @Column({ name: 'total_sales', type: 'decimal', precision: 12, scale: 2, default: 0 })
  totalSales!: string;

  /**
   * Average rating (1-5 stars)
   *
   * @consistency-model EVENTUAL
   * @updated-by community-service (when testimonial is submitted)
   * @reconciliation Weekly reconciliation
   */
  @Column({ name: 'average_rating', type: 'decimal', precision: 3, scale: 2, nullable: true })
  averageRating?: string | null;

  // ========================================
  // REMOVED FIELDS (Now computed on demand)
  // ========================================

  // ❌ REMOVED: artworkCount - Fetch from artwork-service
  // ❌ REMOVED: followerCount - Fetch from community-service
  // ❌ REMOVED: reviewCount - Fetch from community-service

  // ========================================
  // SEO & DISCOVERY
  // ========================================

  /**
   * SEO meta description
   */
  @Column({ name: 'meta_description', type: 'varchar', length: 500, nullable: true })
  metaDescription?: string | null;

  /**
   * Searchable tags/keywords
   */
  @Column({ name: 'tags', type: 'jsonb', nullable: true })
  tags?: string[] | null;

  // ========================================
  // RELATIONSHIPS (WITHIN SERVICE)
  // ========================================

  /**
   * Seller's portfolio websites
   * @relationship One-to-many within same service
   */
  @OneToMany(() => SellerWebsite, (website) => website.sellerProfile, {
    cascade: true
  })
  websites?: SellerWebsite[];
}
```

**Key Changes:**
1. ❌ **REMOVED** `artworkCount` - Fetch from artwork-service API
2. ❌ **REMOVED** `followerCount` - Fetch from community-service API
3. ❌ **REMOVED** `reviewCount` - Fetch from community-service API
4. ❌ **REMOVED** TypeORM relationship to User entity
5. ✅ **KEPT** `soldArtworkCount` - Critical business metric
6. ✅ **KEPT** `totalSales` - Critical business metric
7. ✅ **KEPT** `averageRating` - Important for seller reputation
8. ✅ **ADDED** Consistency documentation for retained metrics
9. ✅ **ADDED** Better indexing for featured/verified sellers

**Migration:**
```sql
-- Remove denormalized counters
ALTER TABLE seller_profiles
DROP COLUMN IF EXISTS artwork_count,
DROP COLUMN IF EXISTS follower_count,
DROP COLUMN IF EXISTS review_count;

-- Add new indexes for filtering
CREATE INDEX idx_seller_profiles_featured_active
ON seller_profiles(is_featured, is_active)
WHERE is_featured = true AND is_active = true;

CREATE INDEX idx_seller_profiles_verified_active_type
ON seller_profiles(is_active, profile_type, is_verified);

-- Add comments for remaining metrics
COMMENT ON COLUMN seller_profiles.sold_artwork_count IS
'EVENTUAL consistency - Updated by orders-service when order fulfilled';

COMMENT ON COLUMN seller_profiles.total_sales IS
'EVENTUAL consistency - Updated by orders-service when order fulfilled';

COMMENT ON COLUMN seller_profiles.average_rating IS
'EVENTUAL consistency - Updated by community-service when testimonial submitted';
```

---

### Entity 3: SellerWebsite ✅ (No Changes)

**Status:** Keep as-is

**File:** `apps/identity-service/src/domain/entities/seller_websites.entity.ts`

```typescript
import { AbstractEntity } from "@app/common";
import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { SellerProfile } from "./seller_profiles.entity";

/**
 * SellerWebsite
 * Portfolio and social media links for seller profiles
 *
 * @service identity-service
 * @ownership SOLE
 * @relationship Many-to-one with SellerProfile (same service)
 */
@Entity({ name: 'seller_websites' })
@Index(['sellerId'])
@Index(['sellerId', 'displayOrder'])
export class SellerWebsite extends AbstractEntity {
  @PrimaryGeneratedColumn('uuid', { name: 'website_id' })
  websiteId!: string;

  /**
   * Seller who owns this link
   * @reference identity-service SellerProfile.profileId
   */
  @Column({ name: 'seller_id', type: 'uuid' })
  sellerId!: string;

  /**
   * Website type (portfolio, shop, social, etc.)
   */
  @Column({ name: 'website_type', type: 'varchar', length: 50, default: 'portfolio' })
  websiteType!: string;

  @Column({ type: 'varchar', length: 255 })
  title!: string;

  @Column({ type: 'varchar', length: 1024 })
  url!: string;

  @Column({ type: 'text', nullable: true })
  description?: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  icon?: string | null;

  @Column({ name: 'display_order', type: 'int', default: 0 })
  displayOrder!: number;

  @Column({ name: 'is_visible', type: 'boolean', default: true })
  isVisible!: boolean;

  /**
   * TypeORM relationship (same service - OK to use)
   */
  @ManyToOne(() => SellerProfile, (profile) => profile.websites, {
    onDelete: 'CASCADE'
  })
  @JoinColumn({ name: 'seller_id' })
  sellerProfile?: SellerProfile;
}
```

**Changes:** None - this entity is already well-designed

---

### Entity 4: RefreshToken ✅ (No Changes)

**Status:** Keep as-is

**File:** `apps/identity-service/src/domain/entities/refresh-token.entity.ts`

```typescript
import { AbstractEntity } from "@app/common";
import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

/**
 * RefreshToken
 * JWT refresh tokens for authentication
 *
 * @service identity-service
 * @ownership SOLE
 */
@Entity({ name: 'refresh_tokens' })
@Index(['userId'])
@Index(['token'], { unique: true })
@Index(['expiresAt'])
export class RefreshToken extends AbstractEntity {
  @PrimaryGeneratedColumn('uuid', { name: 'token_id' })
  id!: string;

  /**
   * User who owns this token
   * @reference identity-service user.id
   */
  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  /**
   * The refresh token (hashed)
   */
  @Column({ type: 'varchar', length: 512, unique: true })
  token!: string;

  /**
   * Token expiration time
   */
  @Column({ name: 'expires_at', type: 'timestamp with time zone' })
  expiresAt!: Date;

  /**
   * Whether token has been used/revoked
   */
  @Column({ name: 'is_revoked', type: 'boolean', default: false })
  isRevoked!: boolean;

  /**
   * IP address when token was created
   */
  @Column({ name: 'ip_address', type: 'varchar', length: 45, nullable: true })
  ipAddress?: string | null;

  /**
   * User agent when token was created
   */
  @Column({ name: 'user_agent', type: 'varchar', length: 512, nullable: true })
  userAgent?: string | null;
}
```

**Changes:** None - this entity is already well-designed

---

## Service API Updates

### New API Endpoints Needed

Since we removed denormalized counters, we need endpoints to fetch them:

```typescript
// apps/identity-service/src/presentation/http/controllers/seller-profiles.controller.ts

/**
 * Get seller profile with computed statistics
 * Fetches real-time counts from other services
 */
@Get(':sellerId')
async getSellerProfile(@Param('sellerId') sellerId: string) {
  const profile = await this.sellerProfileService.findOne(sellerId);

  // These stats are now fetched on-demand and cached in Redis
  const stats = await this.sellerProfileService.getSellerStats(sellerId);

  return {
    ...profile,
    stats: {
      artworkCount: stats.artworkCount,      // From artwork-service
      followerCount: stats.followerCount,    // From community-service
      reviewCount: stats.reviewCount,        // From community-service
      // Core metrics come from DB:
      soldArtworkCount: profile.soldArtworkCount,
      totalSales: profile.totalSales,
      averageRating: profile.averageRating,
    }
  };
}

/**
 * Bulk update seller metrics (called by other services)
 * This is how orders-service updates soldArtworkCount
 */
@Put(':sellerId/metrics')
@UseGuards(M2MJwtGuard) // Only allow service-to-service calls
async updateSellerMetrics(
  @Param('sellerId') sellerId: string,
  @Body() metrics: UpdateSellerMetricsDto
) {
  return await this.sellerProfileService.updateMetrics(sellerId, metrics);
}
```

---

## Service Layer Implementation

### SellerProfileService with Computed Stats

```typescript
// apps/identity-service/src/application/services/seller-profile.service.ts

import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Redis } from 'ioredis';
import { SellerProfile } from '../../domain/entities/seller_profiles.entity';
import { ArtworkClient } from '@app/api-clients';
// Future: import { CommunityClient } from '@app/api-clients';

interface SellerStats {
  artworkCount: number;
  followerCount: number;
  reviewCount: number;
}

@Injectable()
export class SellerProfileService {
  private readonly logger = new Logger(SellerProfileService.name);

  constructor(
    @InjectRepository(SellerProfile)
    private readonly profileRepo: Repository<SellerProfile>,
    private readonly artworkClient: ArtworkClient,
    // private readonly communityClient: CommunityClient,
    private readonly redis: Redis,
  ) {}

  /**
   * Get seller statistics (computed on demand, cached in Redis)
   */
  async getSellerStats(sellerId: string): Promise<SellerStats> {
    const cacheKey = `seller:${sellerId}:stats`;

    // Try cache first
    const cached = await this.redis.get(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }

    // Fetch from other services in parallel
    const [artworkCount, followerCount, reviewCount] = await Promise.all([
      this.artworkClient.getCountsBySeller(sellerId)
        .then(res => res.data?.total || 0)
        .catch(err => {
          this.logger.error(`Failed to fetch artwork count for ${sellerId}`, err);
          return 0;
        }),

      // TODO: Implement when community-client is ready
      Promise.resolve(0), // this.communityClient.getFollowerCount(sellerId),
      Promise.resolve(0), // this.communityClient.getReviewCount(sellerId),
    ]);

    const stats: SellerStats = {
      artworkCount,
      followerCount,
      reviewCount,
    };

    // Cache for 5 minutes
    await this.redis.setex(cacheKey, 300, JSON.stringify(stats));

    return stats;
  }

  /**
   * Update core seller metrics (called by other services)
   */
  async updateMetrics(
    sellerId: string,
    metrics: Partial<{
      soldArtworkCount: number;
      totalSales: string;
      averageRating: string;
    }>
  ): Promise<SellerProfile> {
    await this.profileRepo.update({ profileId: sellerId }, metrics);

    // Invalidate cache
    await this.redis.del(`seller:${sellerId}:stats`);

    return this.profileRepo.findOne({ where: { profileId: sellerId } });
  }
}
```

---

## Migration Steps

### Step 1: Add New Indexes (Safe - No Downtime)

```sql
-- Run this first, can run while service is live
CREATE INDEX CONCURRENTLY idx_users_active_created
ON users(is_active, created_at);

CREATE INDEX CONCURRENTLY idx_users_google_id_partial
ON users(google_id) WHERE google_id IS NOT NULL;

CREATE INDEX CONCURRENTLY idx_seller_profiles_featured_active
ON seller_profiles(is_featured, is_active)
WHERE is_featured = true AND is_active = true;

CREATE INDEX CONCURRENTLY idx_seller_profiles_verified_active_type
ON seller_profiles(is_active, profile_type, is_verified);
```

### Step 2: Deploy Code Changes (Feature Flag)

```typescript
// Use feature flag to control behavior
const USE_COMPUTED_STATS = process.env.USE_COMPUTED_STATS === 'true';

if (USE_COMPUTED_STATS) {
  // Fetch from other services
  stats = await this.getSellerStats(sellerId);
} else {
  // Use DB fields (old behavior)
  stats = {
    artworkCount: profile.artworkCount,
    followerCount: profile.followerCount,
    reviewCount: profile.reviewCount,
  };
}
```

### Step 3: Test with Feature Flag Enabled

- Monitor Redis cache hit rates
- Monitor API latency to artwork-service
- Verify stats are accurate

### Step 4: Drop Old Columns (Requires Downtime)

```sql
BEGIN;

-- Remove old columns
ALTER TABLE seller_profiles
DROP COLUMN IF EXISTS artwork_count,
DROP COLUMN IF EXISTS follower_count,
DROP COLUMN IF EXISTS review_count;

-- Add column comments
COMMENT ON COLUMN seller_profiles.sold_artwork_count IS
'EVENTUAL consistency - Updated by orders-service when order fulfilled';

COMMENT ON COLUMN seller_profiles.total_sales IS
'EVENTUAL consistency - Updated by orders-service when order fulfilled';

COMMENT ON COLUMN seller_profiles.average_rating IS
'EVENTUAL consistency - Updated by community-service when testimonial submitted';

COMMIT;
```

### Step 5: Remove Feature Flag

```typescript
// Remove feature flag code, always use computed stats
const stats = await this.getSellerStats(sellerId);
```

---

## Testing Checklist

### Unit Tests

- [ ] User entity validation
- [ ] SellerProfile entity validation
- [ ] SellerProfileService.getSellerStats() with mocked clients
- [ ] SellerProfileService.updateMetrics()

### Integration Tests

- [ ] Create seller profile → verify in DB
- [ ] Fetch seller profile → verify stats are computed
- [ ] Update seller metrics → verify DB updated
- [ ] Cache invalidation works correctly

### Performance Tests

- [ ] Profile page load time < 300ms (with cold cache)
- [ ] Profile page load time < 100ms (with warm cache)
- [ ] Stats API response time < 200ms
- [ ] Parallel requests don't cause cache stampede

### Migration Tests

- [ ] Run migration on test DB copy
- [ ] Verify no data loss
- [ ] Verify indexes created successfully
- [ ] Rollback migration works

---

## Rollback Plan

### If Issues Found in Step 3 (Feature Flag Testing)

1. Set `USE_COMPUTED_STATS=false`
2. Restart service
3. Old behavior restored immediately

### If Issues Found After Step 4 (Columns Dropped)

1. **Cannot rollback** - columns are gone
2. Re-run migration to add columns back:

```sql
ALTER TABLE seller_profiles
ADD COLUMN artwork_count INT DEFAULT 0,
ADD COLUMN follower_count INT DEFAULT 0,
ADD COLUMN review_count INT DEFAULT 0;

-- Backfill from other services (manual script needed)
```

3. Set `USE_COMPUTED_STATS=false`
4. Backfill counters via API calls

---

## API Contract Changes

### Before (Denormalized Counters in Response)

```json
{
  "profileId": "uuid",
  "displayName": "John Doe",
  "artworkCount": 42,
  "followerCount": 150,
  "reviewCount": 23,
  "soldArtworkCount": 12,
  "totalSales": "15000.00"
}
```

### After (Stats in Separate Object)

```json
{
  "profileId": "uuid",
  "displayName": "John Doe",
  "stats": {
    "artworkCount": 42,          // Computed
    "followerCount": 150,        // Computed
    "reviewCount": 23,           // Computed
    "soldArtworkCount": 12,      // From DB
    "totalSales": "15000.00"     // From DB
  }
}
```

**Why this is better:**
- Clear separation of stored vs. computed data
- Easier to cache the stats object separately
- Forward compatible - can add more computed stats without schema changes

---

## Summary

### What Changed
- ❌ Removed 3 denormalized counters from SellerProfile
- ✅ Added service to compute stats on demand
- ✅ Added Redis caching for computed stats
- ✅ Added API endpoint for other services to update core metrics
- ✅ Improved indexing for common queries
- ✅ Better documentation and consistency models

### What Stayed the Same
- User entity (minimal changes)
- SellerWebsite entity (no changes)
- RefreshToken entity (no changes)
- All external API contracts work with new stats structure

### Benefits
- **Single source of truth** for artwork/follower/review counts
- **No sync complexity** - no drift, no reconciliation jobs
- **Better performance** - Redis caching + indexed queries
- **Clearer service boundaries** - identity-service doesn't pretend to own data from other services

### Trade-offs
- Extra HTTP calls to fetch stats (mitigated by Redis caching)
- Core metrics still use eventual consistency (but documented)
- Slightly more complex service layer logic

---

**Next Steps:**
1. Review this guide with team
2. Implement SellerProfileService changes
3. Add Redis caching layer
4. Write integration tests
5. Deploy with feature flag
6. Monitor and validate
7. Drop old columns when confident

**Status:** 📝 Ready for Implementation
**Estimated Effort:** 3-4 days
**Risk Level:** 🟡 Medium (requires careful migration)

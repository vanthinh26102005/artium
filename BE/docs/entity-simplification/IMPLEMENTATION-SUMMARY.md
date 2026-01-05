# Entity Simplification - Implementation Summary

## Quick Reference

This document provides a consolidated summary of all entity changes across services. For detailed guides, see individual service markdown files.

## Priority & Sequencing

### Phase 1: Foundation (Weeks 1-3) 🔴 Critical
**Order:** identity-service → artwork-service → orders-service

| Service | Key Changes | Impact | Effort |
|---------|-------------|--------|--------|
| **identity-service** | Remove 3 denormalized counters, add computed stats API | Medium | 3-4 days |
| **artwork-service** | Move likes/comments from community-service, add explicit junction tables | High | 5-7 days |
| **orders-service** | Remove CartItem cache, document OrderItem snapshots | Medium | 2-3 days |

### Phase 2: Transactions (Weeks 4-5) 🟡 Important
**Order:** payments-service

| Service | Key Changes | Impact | Effort |
|---------|-------------|--------|--------|
| **payments-service** | Document cross-service references, no major changes | Low | 1-2 days |

### Phase 3: Social Features (Weeks 6-7) 🟡 Important
**Order:** community-service

| Service | Key Changes | Impact | Effort |
|---------|-------------|--------|--------|
| **community-service** | Remove artwork polymorphism, create explicit junction tables for moments/moodboards | High | 5-6 days |

### Phase 4: Supporting Services (Weeks 8-9) 🟢 Low Priority
**Order:** crm → events → messaging → notifications

| Service | Key Changes | Impact | Effort |
|---------|-------------|--------|--------|
| **crm-service** | Replace JSON arrays with junction tables | Medium | 2-3 days |
| **events-service** | Replace JSON arrays with junction tables | Medium | 2-3 days |
| **messaging-service** | Minimal changes, mostly documentation | Low | 1 day |
| **notifications-service** | Minimal changes, mostly documentation | Low | 1 day |

## Common Patterns Applied Across All Services

### Pattern 1: Cross-Service References (All Services)

**DO:**
```typescript
/**
 * @reference {service-name} {EntityName}.{fieldName}
 * @fetchVia {apiClient}.{method}()
 */
@Column({ name: 'user_id', type: 'uuid' })
userId!: string;
```

**DON'T:**
```typescript
@ManyToOne(() => User)  // User is in different service!
@JoinColumn({ name: 'user_id' })
user?: User;
```

### Pattern 2: Denormalized Counters

**Classify Each Counter:**
- **STRONG** consistency: Update in same transaction (OrderItem count)
- **EVENTUAL** consistency: Update async, reconcile periodically (like counts)
- **COMPUTED**: Don't store, calculate on demand (total followers)

**Document:**
```typescript
/**
 * @consistency-model EVENTUAL
 * @updated-by Incremented when ArtworkLike created
 * @reconciliation Daily reconciliation job
 */
@Column({ name: 'like_count', type: 'int', default: 0 })
likeCount!: number;
```

### Pattern 3: JSON Arrays → Junction Tables

**BEFORE:**
```typescript
@Column({ type: 'jsonb' })
taggedArtworkIds?: string[];
```

**AFTER:**
```typescript
@Entity({ name: 'moment_tagged_artworks' })
class MomentTaggedArtwork {
  @PrimaryColumn('uuid') momentId: string;
  @PrimaryColumn('uuid') artworkId: string;
  @CreateDateColumn() createdAt: Date;
}
```

### Pattern 4: Cached Data

**Classify:**
- **Immutable snapshot**: Historical record (OrderItem.artworkTitle) - KEEP
- **Refreshable cache**: Temporary performance optimization - REMOVE or add TTL
- **Denormalized for query**: Foreign data needed for filtering (ArtworkLike.sellerId) - KEEP

## Entity Change Matrix

| Entity | Service | Action | Reason |
|--------|---------|--------|--------|
| **User** | identity-service | ✅ Keep, improve docs | No issues |
| **SellerProfile** | identity-service | 🔄 Remove counters | Fetch from other services |
| **Artwork** | artwork-service | 🔄 Add counters, explicit junction | Prepare for likes/comments |
| **ArtworkLike** | artwork-service | 🆕 Create, migrate | Move from community-service |
| **ArtworkComment** | artwork-service | 🆕 Create, migrate | Move from community-service |
| **ArtworkTag** | artwork-service | 🆕 Create explicit | Replace @JoinTable |
| **CartItem** | orders-service | 🔄 Remove cache | Fetch fresh data |
| **OrderItem** | orders-service | ✅ Keep snapshot | Historical record |
| **Like** (polymorphic) | community-service | 🔄 Remove ARTWORK type | Moved to artwork-service |
| **Comment** (polymorphic) | community-service | 🔄 Remove ARTWORK type | Moved to artwork-service |
| **Moment** | community-service | 🔄 Add explicit junction | Replace taggedArtworkIds array |
| **Moodboard** | community-service | 🔄 Already has junction | Minor improvements |
| **PrivateView** | crm-service | 🔄 Add explicit junction | Replace invitedContactIds array |
| **Event** | events-service | ✅ Keep, improve docs | No major issues |
| **Conversation** | messaging-service | ✅ Keep | Well-designed |
| **NotificationHistory** | notifications-service | ✅ Keep | Well-designed |

## Critical Data Migrations

### Migration 1: Artwork Likes (community → artwork)

**Complexity:** 🔴 High
**Downtime:** Minimal (dual writes possible)
**Data Volume:** Potentially millions of rows

```sql
-- Step 1: Create table in artwork-service
CREATE TABLE artwork_likes (...);

-- Step 2: Copy data
INSERT INTO artwork_service.artwork_likes
SELECT ... FROM community_service.likes WHERE likeable_type = 'ARTWORK';

-- Step 3: Deploy new artwork-service code (reads from new table)
-- Step 4: Deploy new community-service code (no longer handles artwork likes)
-- Step 5: Drop old data
DELETE FROM community_service.likes WHERE likeable_type = 'ARTWORK';
```

### Migration 2: Artwork Comments (community → artwork)

**Complexity:** 🔴 High
**Downtime:** Minimal (dual writes possible)
**Data Volume:** Potentially millions of rows

Similar to artwork likes migration.

### Migration 3: CartItem Cache Removal (orders-service)

**Complexity:** 🟡 Medium
**Downtime:** None (API change only)
**Data Volume:** Low (just schema change)

```sql
-- Safe to run while service is live
ALTER TABLE cart_items
DROP COLUMN artwork_title,
DROP COLUMN artwork_image_url,
DROP COLUMN price;
```

## API Contract Changes

### Changes That Require Frontend Updates

| Endpoint | Change | Required Frontend Update |
|----------|--------|--------------------------|
| `GET /api/v1/seller-profiles/:id` | Stats moved to nested object | Update property access: `profile.stats.artworkCount` |
| `GET /api/v1/cart` | Artwork data in nested object | Update property access: `item.artwork.title` |
| `POST /api/v1/artworks/:id/like` | Moved to artwork-service | Update API base URL |
| `POST /api/v1/artworks/:id/comments` | Moved to artwork-service | Update API base URL |

### Backward Compatibility Strategy

**Option A: API Gateway Proxy (Recommended)**
```typescript
// API Gateway proxies old endpoints to new services
// /api/v1/community/artworks/:id/like → /api/v1/artworks/:id/like
```

**Option B: Deprecation Headers**
```typescript
// Old endpoint returns deprecation warning
response.headers['X-API-Deprecated'] = 'true';
response.headers['X-API-Deprecation-Date'] = '2026-03-01';
response.headers['X-API-Alternative'] = 'POST /api/v1/artworks/:id/like';
```

## Testing Strategy

### Unit Tests (Per Service)
- [ ] Entity validation
- [ ] Service layer logic
- [ ] API client calls
- [ ] Migration scripts (dry-run)

### Integration Tests (Cross-Service)
- [ ] Create order → verify OrderItem snapshot
- [ ] Like artwork → verify counter increment
- [ ] Load cart → verify fresh artwork data
- [ ] Seller profile → verify computed stats

### Performance Tests
- [ ] Cart load time < 500ms (95th percentile)
- [ ] Seller profile load < 300ms (95th percentile)
- [ ] Artwork with likes/comments < 200ms (95th percentile)

### Migration Tests
- [ ] Run migrations on production DB copy
- [ ] Verify data integrity (checksums)
- [ ] Verify no orphaned references
- [ ] Rollback procedure works

## Rollback Plan

### Phase 1-2 (Foundation)
**If issues found:** Revert code deployment, keep DB changes (backward compatible)

### Phase 3 (Community Service)
**If issues found:**
- Artwork likes/comments: Dual-write to both services temporarily
- Frontend: Use feature flag to switch between old/new endpoints

### Nuclear Option
**If catastrophic failure:**
1. Revert all code deployments
2. Restore database backups (if schema changes are breaking)
3. Re-run rollback migrations

## Success Criteria

### Code Quality ✅
- [ ] Zero cross-service TypeORM relationships
- [ ] All foreign keys documented with `@reference`
- [ ] All cached data classified (snapshot/refreshable/denormalized)
- [ ] All JSON arrays replaced with junction tables

### Performance ✅
- [ ] No regression in critical user flows (< 5% slower)
- [ ] Improved query performance for "most liked artworks"
- [ ] Seller profile loads < 300ms with cache

### Data Integrity ✅
- [ ] No orphaned references
- [ ] Counter drift < 1% for eventual consistency
- [ ] All migrated data verified (checksums match)

## Timeline

**Total Duration:** 10 weeks (with 1-2 developers)

```
Week 1-3:  identity + artwork + orders services
Week 4-5:  payments-service
Week 6-7:  community-service
Week 8-9:  crm + events + messaging + notifications
Week 10:   Integration testing, validation, documentation
```

## Communication Plan

### Team Notification
- [ ] Kickoff meeting (explain strategy)
- [ ] Weekly progress updates
- [ ] Daily standups during critical migrations
- [ ] Post-migration retrospective

### Stakeholder Notification
- [ ] Product team: API changes that affect frontend
- [ ] QA team: New test scenarios
- [ ] DevOps: Migration downtime (if any)
- [ ] Customer support: No user-facing changes expected

---

**Quick Start:**
1. Read this summary
2. Read your service's detailed guide
3. Check [10-cross-service-references.md](./10-cross-service-references.md)
4. Start with identity-service (lowest risk)

**Status:** 📝 Ready for Team Review
**Last Updated:** 2026-01-05

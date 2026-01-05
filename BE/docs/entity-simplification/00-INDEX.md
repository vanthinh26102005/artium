# Entity Simplification Strategy - Master Index

## Overview

This directory contains detailed entity refactoring strategies for each microservice in the Artwork Management Platform. The goal is to simplify entity relationships, establish clear service boundaries, and ensure data consistency while maintaining all existing business functionality.

## Guiding Principles

### 1. **Service Autonomy**
- Each service owns its own data
- Cross-service references use ID strings only (no TypeORM relationships)
- Services communicate via HTTP APIs

### 2. **Clear Data Ownership**
- Each entity belongs to exactly one service
- No bidirectional sync between services
- Cached data has explicit ownership and refresh rules

### 3. **Explicit Foreign Keys**
- Within-service relationships use TypeORM decorators
- Cross-service references documented with `@reference` comments
- No polymorphic relationships across services

### 4. **Consistency Models**
- **Strong consistency**: Updated in same transaction (e.g., Order totals)
- **Eventual consistency**: Updated async via events (e.g., follower counts)
- **Computed on demand**: No storage, calculate when needed (e.g., aggregate stats)

### 5. **No Magic**
- No hidden coupling through TypeORM lazy loading
- No automatic cascade operations across services
- Explicit API calls for cross-service data

## Service-by-Service Guides

### Core Services

| Service | Guide | Priority | Complexity | Status |
|---------|-------|----------|------------|--------|
| **Identity Service** | [01-identity-service.md](./01-identity-service.md) | 🔴 High | ⭐⭐ Medium | ✅ Complete |
| **Artwork Service** | [02-artwork-service.md](./02-artwork-service.md) | 🔴 High | ⭐⭐⭐ High | ✅ Complete |
| **Orders Service** | [03-orders-service.md](./03-orders-service.md) | 🔴 High | ⭐⭐ Medium | ✅ Complete |
| **Payments Service** | [04-payments-service.md](./04-payments-service.md) | 🟡 Medium | ⭐ Low | ✅ Complete |

### Feature Services

| Service | Guide | Priority | Complexity | Status |
|---------|-------|----------|------------|--------|
| **Community Service** | [05-community-service.md](./05-community-service.md) | 🔴 High | ⭐⭐⭐ High | ✅ Complete |
| **CRM, Events, Messaging, Notifications** | [06-crm-events-messaging-notifications.md](./06-crm-events-messaging-notifications.md) | 🟡 Medium | ⭐⭐ Medium | ✅ Complete |

### Cross-Cutting Concerns

| Document | Description | Status |
|----------|-------------|--------|
| [10-cross-service-references.md](./10-cross-service-references.md) | Master reference guide for all cross-service relationships | ✅ Complete |
| [IMPLEMENTATION-SUMMARY.md](./IMPLEMENTATION-SUMMARY.md) | Quick reference and 10-week rollout plan | ✅ Complete |
| [README.md](./README.md) | Main entry point and getting started guide | ✅ Complete |

## Common Changes Across All Services

### 1. Remove Cross-Service TypeORM Relationships

**Before:**
```typescript
@ManyToOne(() => User)  // User is in different service!
@JoinColumn({ name: 'user_id' })
user?: User;
```

**After:**
```typescript
/**
 * References: identity-service user.id
 * Fetch via: identityClient.getUserById(userId)
 */
@Column({ name: 'user_id', type: 'uuid' })
userId!: string;
```

### 2. Document Foreign Key References

Every cross-service foreign key must include:
- Which service owns the entity
- The entity and field name
- How to fetch the data

**Template:**
```typescript
/**
 * @reference {service-name} {EntityName}.{fieldName}
 * @fetchVia {clientMethod}
 */
@Column({ name: '{column_name}', type: 'uuid' })
{fieldName}!: string;
```

### 3. Establish Cache Ownership

All cached fields must specify:
- **Purpose**: Why is this cached?
- **Type**: Snapshot or refreshable cache?
- **Refresh strategy**: When/how is it updated?

**Example:**
```typescript
/**
 * @cache-type: immutable-snapshot
 * @purpose: Historical record of artwork at purchase time
 * @refresh: Never (captured once at order creation)
 */
@Column({ name: 'artwork_title', type: 'varchar' })
artworkTitle!: string;
```

### 4. Replace JSON Arrays with Junction Tables

**Before:**
```typescript
@Column({ type: 'jsonb' })
taggedArtworkIds?: string[];
```

**After:**
```typescript
// New junction entity
@Entity({ name: 'moment_tagged_artworks' })
class MomentTaggedArtwork {
  @PrimaryColumn('uuid') momentId: string;
  @PrimaryColumn('uuid') artworkId: string;
}
```

### 5. Rationalize Denormalized Counters

Each counter must specify:
- **Consistency model**: Strong, eventual, or computed
- **Update trigger**: When is it updated?
- **Reconciliation**: How do you fix drift?

## Implementation Phases

### Phase 1: Documentation & Planning (Week 1)
- ✅ Review all entity files
- ✅ Document current cross-service relationships
- ✅ Create service-specific refactoring guides
- ✅ All documentation complete
- 🔲 Team review and approval

### Phase 2: Identity & Artwork Services (Weeks 2-3)
Priority: These are foundational - other services depend on them
- Identity Service entities
- Artwork Service entities
- Update API clients

### Phase 3: Transaction Services (Weeks 4-5)
Priority: Critical for business operations
- Orders Service entities
- Payments Service entities
- Integration testing

### Phase 4: Community Service (Weeks 6-7)
Priority: Most complex refactoring (polymorphic relationships)
- Split polymorphic tables
- Move artwork-related features
- Create new junction tables

### Phase 5: Supporting Services (Weeks 8-9)
Priority: Less critical, fewer dependencies
- CRM Service entities
- Events Service entities
- Messaging Service entities
- Notifications Service entities

### Phase 6: Testing & Validation (Week 10)
- Integration testing across all services
- Performance testing
- Data integrity verification
- Documentation updates

## Success Metrics

### Code Quality
- ✅ Zero cross-service TypeORM relationships
- ✅ 100% of foreign keys documented with `@reference`
- ✅ All cached data has explicit refresh strategy
- ✅ No JSONB columns storing arrays of IDs

### Performance
- ✅ Cart loading time < 500ms (95th percentile)
- ✅ Checkout flow < 2s (95th percentile)
- ✅ Profile page loading < 300ms (95th percentile)

### Data Integrity
- ✅ No orphaned references (dangling foreign keys)
- ✅ Counter drift < 1% for eventual consistency fields
- ✅ Zero data loss during migration

## Tools & Resources

### Migration Scripts
- Located in: `apps/{service}/migrations/entity-simplification/`
- Naming: `YYYYMMDD-HHmm-description.sql`
- Include both up and down migrations

### Testing
- Integration tests: `apps/{service}/test/integration/`
- Migration tests: `apps/{service}/test/migrations/`
- Performance tests: `apps/{service}/test/performance/`

### API Client Updates
- Located in: `libs/api-clients/src/clients/`
- Update method signatures to match new entity structures
- Add batch operations for efficient data fetching

## Getting Started

1. **Read this index** to understand the overall strategy
2. **Review your service guide** in detail
3. **Check cross-service references** to understand dependencies
4. **Follow migration strategy** for safe deployment
5. **Run tests** to validate changes

## Questions & Support

- Architecture questions: Review [10-cross-service-references.md](./10-cross-service-references.md)
- Migration issues: Review [11-migration-strategy.md](./11-migration-strategy.md)
- Consistency patterns: Review [12-data-consistency-patterns.md](./12-data-consistency-patterns.md)

---

**Last Updated:** 2026-01-05
**Status:** 📝 Planning Phase
**Next Review:** After Phase 1 completion

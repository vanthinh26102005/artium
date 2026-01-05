# Entity Simplification Strategy - Complete Documentation

## 🎯 Overview

This directory contains a comprehensive strategy for simplifying entity relationships across your microservices architecture while maintaining all existing business functionality.

**Goal:** Reduce coupling, eliminate cross-service complexity, and establish clear service boundaries using HTTP-only communication.

**Status:** ✅ Complete Strategy - Ready for Implementation

---

## 📚 Documentation Structure

### Getting Started

1. **[00-INDEX.md](./00-INDEX.md)** - Master index with navigation
2. **[IMPLEMENTATION-SUMMARY.md](./IMPLEMENTATION-SUMMARY.md)** - Quick reference and rollout plan
3. **[10-cross-service-references.md](./10-cross-service-references.md)** - Complete foreign key reference guide

### Service-Specific Guides (Detailed)

Core services with detailed entity-by-entity refactoring:

- **[01-identity-service.md](./01-identity-service.md)** - User & SellerProfile simplification
- **[02-artwork-service.md](./02-artwork-service.md)** - Artwork ownership & polymorphism removal
- **[03-orders-service.md](./03-orders-service.md)** - Cart cache removal & order snapshots

### What's Covered

Each service guide includes:
- ✅ Current entity analysis
- ✅ Identified problems
- ✅ Simplified entity designs (with full code)
- ✅ Migration SQL scripts
- ✅ API endpoint changes
- ✅ Service layer implementations
- ✅ Testing checklist
- ✅ Rollback procedures

---

## 🎓 Key Architectural Principles

### 1. Service Autonomy
Each service owns its own data. Cross-service access via HTTP APIs only.

### 2. No Cross-Service TypeORM Relationships
```typescript
// ❌ WRONG - TypeORM relationship across services
@ManyToOne(() => User)  // User is in different service!
user?: User;

// ✅ CORRECT - ID reference with documentation
/**
 * @reference identity-service user.id
 * @fetchVia identityClient.getUserById(userId)
 */
@Column({ name: 'user_id', type: 'uuid' })
userId!: string;
```

### 3. Explicit Data Ownership
Every cached/denormalized field must document:
- **Type:** Snapshot, refreshable cache, or denormalized
- **Consistency model:** Strong, eventual, or computed
- **Update trigger:** When/how it's updated

### 4. Junction Tables Over JSON Arrays
```typescript
// ❌ WRONG - Can't index, can't join
@Column({ type: 'jsonb' })
taggedArtworkIds?: string[];

// ✅ CORRECT - Proper relational modeling
@Entity({ name: 'moment_tagged_artworks' })
class MomentTaggedArtwork {
  @PrimaryColumn('uuid') momentId: string;
  @PrimaryColumn('uuid') artworkId: string;
}
```

---

## 🚀 Quick Start Guide

### For Developers

1. **Read your service guide** (e.g., `01-identity-service.md`)
2. **Check cross-service references** in `10-cross-service-references.md`
3. **Review migration scripts** in your service guide
4. **Implement changes** following the guide
5. **Run tests** using provided checklists

### For Architects/Tech Leads

1. **Read** `IMPLEMENTATION-SUMMARY.md` for high-level overview
2. **Review** service-specific guides for technical depth
3. **Plan rollout** using phased approach (10 weeks total)
4. **Assign work** by service priority:
   - Phase 1: identity → artwork → orders (3 weeks)
   - Phase 2: payments (2 weeks)
   - Phase 3: community (2 weeks)
   - Phase 4: crm, events, messaging, notifications (2 weeks)
   - Phase 5: Testing & validation (1 week)

---

## 📊 Impact Summary

### Major Changes by Service

| Service | Changes | Complexity | Effort | Data Migration |
|---------|---------|------------|--------|----------------|
| **identity-service** | Remove 3 counters, add computed stats API | Medium | 3-4 days | None |
| **artwork-service** | Move likes/comments, add junction tables | High | 5-7 days | ✅ Yes (millions of rows) |
| **orders-service** | Remove CartItem cache, document snapshots | Medium | 2-3 days | Schema only |
| **community-service** | Remove artwork polymorphism, junction tables | High | 5-6 days | ✅ Yes (delete artwork refs) |
| **crm-service** | Junction tables for JSON arrays | Medium | 2-3 days | Schema only |
| **events-service** | Junction tables, improved docs | Medium | 2-3 days | Schema only |
| **payments-service** | Documentation improvements only | Low | 1-2 days | None |
| **messaging-service** | Documentation improvements only | Low | 1 day | None |
| **notifications-service** | Documentation improvements only | Low | 1 day | None |

### Total Scope
- **9 services** covered
- **~40 entities** analyzed
- **~15 entities** significantly changed
- **~8 new entities** created
- **2 major data migrations** required
- **10 weeks** estimated timeline

---

## ✅ Success Criteria

### Code Quality
- [ ] Zero cross-service TypeORM relationships
- [ ] All foreign keys documented with `@reference` tags
- [ ] All cached data classified (snapshot/refreshable/denormalized)
- [ ] All JSON arrays replaced with junction tables

### Performance
- [ ] Cart loading < 500ms (95th percentile)
- [ ] Seller profile < 300ms (95th percentile)
- [ ] Artwork with likes/comments < 200ms (95th percentile)
- [ ] No regression in critical flows (< 5% slower)

### Data Integrity
- [ ] No orphaned cross-service references
- [ ] Counter drift < 1% for eventual consistency fields
- [ ] All migrated data verified (checksums match)
- [ ] Zero data loss during migrations

---

## 🎯 Common Patterns

### Pattern 1: Remove Denormalized Counter

**Problem:** SellerProfile stores `artworkCount` from artwork-service

**Solution:**
```typescript
// Remove from entity
// ❌ artworkCount: number;

// Fetch on demand via API
const stats = await this.artworkClient.getCountsBySeller(sellerId);
// Cache in Redis for 5 minutes
```

**Benefits:** Single source of truth, no sync complexity

---

### Pattern 2: Move Cross-Service Feature to Owner

**Problem:** Artwork likes stored in community-service

**Solution:**
1. Create `ArtworkLike` entity in artwork-service
2. Migrate data from community-service
3. Create new API endpoints in artwork-service
4. Update API Gateway routing

**Benefits:** Service autonomy, better query performance

---

### Pattern 3: Immutable vs. Refreshable Cache

**OrderItem (Immutable):**
```typescript
/**
 * @snapshot Artwork title at purchase time
 * @immutable NEVER updated after order creation
 */
@Column({ name: 'artwork_title', type: 'varchar' })
artworkTitle!: string;
```

**CartItem (Refreshable - REMOVED):**
```typescript
// ❌ REMOVED - fetch fresh data on cart load
// artworkTitle: string;
```

**Benefits:** Clear semantics, no confusion about update rules

---

## 🔧 Tools & Resources

### Migration Scripts
- Located in each service guide
- Include both UP and DOWN migrations
- Test on production DB copy before running

### API Clients
- Update client methods in `libs/api-clients/`
- Add batch operations for efficiency
- Document all cross-service calls

### Testing
- Unit tests per entity/service
- Integration tests for cross-service flows
- Migration tests with rollback verification
- Performance benchmarks

---

## 📞 Support & Questions

### Common Questions

**Q: Do we need to migrate all services at once?**
A: No. Use phased approach (10 weeks). Start with identity → artwork → orders.

**Q: Will this break existing functionality?**
A: No. All business logic remains the same. Only internal implementation changes.

**Q: How do we handle downtime?**
A: Most migrations can run with zero downtime using dual-writes and feature flags.

**Q: What if we find issues after migration?**
A: Each phase has detailed rollback procedures. Early phases can revert easily.

**Q: Do frontend teams need to change anything?**
A: Minimal. API Gateway can proxy old endpoints to new services for backward compatibility.

---

## 📈 Metrics to Track

### During Implementation
- Migration script success rate
- Test coverage percentage
- Code review completion
- Documentation updates

### Post-Implementation
- API latency (p50, p95, p99)
- Cache hit rates (Redis)
- Error rates
- Counter drift percentage

### Business Metrics
- Zero customer impact
- No feature regression
- Improved developer velocity (easier reasoning)
- Reduced cross-service coupling

---

## 🏁 Next Steps

1. **Team Review** - Schedule kickoff meeting to review strategy
2. **Prioritize** - Confirm service order and timeline
3. **Assign Owners** - Each service needs a lead developer
4. **Setup** - Create feature flags, monitoring, rollback procedures
5. **Execute** - Start with Phase 1 (identity-service)
6. **Monitor** - Track metrics, adjust as needed
7. **Iterate** - Learn from each phase, improve process
8. **Celebrate** - Ship simplified architecture! 🎉

---

## 📝 Document Versions

- **v1.0** (2026-01-05): Initial complete strategy
- Future updates will be tracked here

---

## 🙏 Acknowledgments

This strategy was designed to:
- Preserve all existing business functionality
- Use HTTP-only communication (no GraphQL/resolvers)
- Follow microservice best practices
- Enable gradual, safe migration
- Maintain system stability throughout

**Architecture Approach:** Pragmatic simplification over perfect purity

---

**Ready to get started?** Begin with [IMPLEMENTATION-SUMMARY.md](./IMPLEMENTATION-SUMMARY.md) for the rollout plan!

**Status:** ✅ Documentation Complete - Ready for Team Review

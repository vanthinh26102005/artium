# Remaining Services - Entity Simplification Guide

This document covers the remaining 4 services that require minimal changes:
- CRM Service
- Events Service
- Messaging Service
- Notifications Service

---

## CRM Service

### Service Overview
**Purpose:** Customer relationship management, private views, email campaigns
**Port:** 3007
**Database:** PostgreSQL (crm_db)

### Current Entities
- Contact
- PrivateView
- PrivateViewArtwork
- Promotion
- EmailCampaign
- CampaignRecipient
- CustomerSegment

### Key Changes

#### 1. Replace JSON Arrays with Junction Tables

**PrivateView: invitedContactIds → PrivateViewInvitee**

**BEFORE:**
```typescript
class PrivateView {
  invitedContactIds?: string[];  // JSON array
  invitedEmails?: string[];      // JSON array
}
```

**AFTER:**
```typescript
@Entity({ name: 'private_view_invitees' })
class PrivateViewInvitee {
  @PrimaryColumn('uuid') viewId: string;
  @PrimaryColumn('uuid') contactId: string;
  @Column({ nullable: true }) email?: string;  // For non-contact guests
  @Column({ default: false }) hasViewed: boolean;
  @Column({ nullable: true }) viewedAt?: Date;
  @CreateDateColumn() invitedAt: Date;
}
```

#### 2. Add Cross-Service Documentation

```typescript
/**
 * Contact
 * @reference identity-service SellerProfile.profileId - Contact owner
 */
@Column({ name: 'seller_id', type: 'uuid' })
sellerId!: string;

/**
 * PrivateViewArtwork
 * @reference artwork-service Artwork.id
 * @reference crm-service PrivateView.viewId
 */
```

### Migration
```sql
-- Create junction table
CREATE TABLE private_view_invitees (
  view_id UUID NOT NULL,
  contact_id UUID,
  email VARCHAR(320),
  has_viewed BOOLEAN DEFAULT FALSE,
  viewed_at TIMESTAMP,
  invited_at TIMESTAMP DEFAULT NOW(),
  PRIMARY KEY (view_id, COALESCE(contact_id::text, email))
);

-- Migrate contact IDs
INSERT INTO private_view_invitees (view_id, contact_id, invited_at)
SELECT pv.view_id, unnest(pv.invited_contact_ids::uuid[]), pv.created_at
FROM private_views pv
WHERE pv.invited_contact_ids IS NOT NULL;

-- Migrate emails
INSERT INTO private_view_invitees (view_id, email, invited_at)
SELECT pv.view_id, unnest(pv.invited_emails::text[]), pv.created_at
FROM private_views pv
WHERE pv.invited_emails IS NOT NULL;

-- Drop old columns
ALTER TABLE private_views
DROP COLUMN invited_contact_ids,
DROP COLUMN invited_emails;
```

### Effort
- **2-3 days** (mostly junction table migration)
- **Risk:** 🟡 Medium

---

## Events Service

### Service Overview
**Purpose:** Event management, RSVPs, attendance tracking
**Port:** 3008
**Database:** PostgreSQL (events_db)

### Current Entities
- Event
- EventRsvp
- EventAttendee
- EventArtwork (junction table)

### Key Changes

#### 1. Replace JSON Arrays

**Event: galleryImages → EventImage**

**BEFORE:**
```typescript
class Event {
  galleryImages?: string[];  // JSON array of URLs
}
```

**AFTER:**
```typescript
@Entity({ name: 'event_images' })
class EventImage {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ name: 'event_id' }) eventId: string;
  @Column({ name: 'image_url', length: 1024 }) imageUrl: string;
  @Column({ name: 'display_order', type: 'int', default: 0 }) displayOrder: number;
  @Column({ nullable: true }) caption?: string;
  @CreateDateColumn() createdAt: Date;
}
```

#### 2. EventArtwork Already Has Junction Table ✅

**Current:**
```typescript
@Entity({ name: 'event_artworks' })
class EventArtwork {
  @PrimaryColumn('uuid') eventId: string;
  @PrimaryColumn('uuid') artworkId: string;
  @Column({ default: 0 }) displayOrder: number;
  @Column({ default: false }) isFeatured: boolean;
}
```

**Status:** Already well-designed! Just add documentation.

#### 3. EventAttendee: artworksViewed Array

**BEFORE:**
```typescript
class EventAttendee {
  artworksViewed?: string[];  // JSON array
}
```

**Decision:** **KEEP as JSON array**
**Reason:**
- Tracking data, not relational
- Don't need to query "which attendees viewed artwork X"
- Just reporting/analytics

### Migration
```sql
-- Create event images table
CREATE TABLE event_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL,
  image_url VARCHAR(1024) NOT NULL,
  display_order INT DEFAULT 0,
  caption TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_event_images_event ON event_images(event_id, display_order);

-- Migrate data
INSERT INTO event_images (event_id, image_url, display_order)
SELECT
  e.event_id,
  unnest(e.gallery_images::text[]) as image_url,
  generate_series(0, array_length(e.gallery_images, 1) - 1) as display_order
FROM events e
WHERE e.gallery_images IS NOT NULL;

-- Drop old column
ALTER TABLE events DROP COLUMN gallery_images;
```

### Effort
- **2-3 days**
- **Risk:** 🟡 Medium

---

## Messaging Service

### Service Overview
**Purpose:** Direct messaging, group chats, conversation management
**Port:** 3009
**Database:** PostgreSQL (messaging_db)

### Current Entities
- Conversation
- ConversationParticipant
- Message
- MessageAttachment
- ReadReceipt
- TypingIndicator

### Analysis Result

✅ **Already well-designed!**

All entities use proper junction tables, foreign key references, and clear ownership.

### Minor Improvements Only

#### 1. Add Cross-Service Documentation

```typescript
/**
 * Conversation
 */
@Column({ nullable: true })
createdBy: string;
// @reference identity-service user.id

@Column({ nullable: true })
relatedEntityId: string;
// @polymorphic
// - EVENT → events-service Event.id
// - ARTWORK → artwork-service Artwork.id

/**
 * Message
 */
@Column()
senderId: string;
// @reference identity-service user.id

@Column({ type: 'jsonb', nullable: true })
mentionedUserIds: string[];
// @reference identity-service user.id[]
```

#### 2. Message.mentionedUserIds - Keep as JSON

**Decision:** **KEEP as JSON array**
**Reason:**
- Mentions are part of message content, not first-class relationships
- Don't need complex queries like "find all messages mentioning user X"
- JSON is fine for this use case

### Migration
```sql
-- Just add comments
COMMENT ON COLUMN conversations.created_by IS
'@reference identity-service user.id';

COMMENT ON COLUMN messages.sender_id IS
'@reference identity-service user.id';

COMMENT ON COLUMN messages.mentioned_user_ids IS
'@reference identity-service user.id[] - Mentioned users in message';
```

### Effort
- **1 day** (documentation only)
- **Risk:** 🟢 Low

---

## Notifications Service

### Service Overview
**Purpose:** Notification tracking and delivery
**Port:** 3010
**Database:** PostgreSQL (notifications_db)

### Current Entities
- NotificationHistory

### Analysis Result

✅ **Already well-designed!**

Single entity with clear ownership and minimal cross-service dependencies.

### Minor Improvements Only

#### 1. Add Cross-Service Documentation

```typescript
/**
 * NotificationHistory
 * Tracks all notifications sent to users
 */
@Entity({ name: 'notification_history' })
export class NotificationHistory extends AbstractEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  /**
   * User who received notification
   * @reference identity-service user.id
   * @fetchVia identityClient.getUserById(userId)
   */
  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  /**
   * Notification channel (EMAIL, SMS, PUSH, IN_APP)
   */
  @Column({ name: 'channel', type: 'varchar', length: 50 })
  channel!: string;

  /**
   * What triggered this notification
   */
  @Column({ name: 'trigger_event', type: 'varchar', length: 100 })
  triggerEvent!: string;

  /**
   * Notification status (PENDING, SENT, FAILED, READ)
   */
  @Column({ name: 'status', type: 'varchar', length: 50, default: 'PENDING' })
  status!: string;

  /**
   * Notification content
   */
  @Column({ type: 'jsonb' })
  content!: {
    subject?: string;
    body: string;
    data?: Record<string, any>;
  };

  /**
   * Related entity (polymorphic, but just for reference)
   * @polymorphic No queries needed, just metadata
   */
  @Column({ name: 'related_entity_type', type: 'varchar', length: 50, nullable: true })
  relatedEntityType?: string | null;

  @Column({ name: 'related_entity_id', type: 'uuid', nullable: true })
  relatedEntityId?: string | null;

  @Column({ name: 'sent_at', type: 'timestamp', nullable: true })
  sentAt?: Date | null;

  @Column({ name: 'read_at', type: 'timestamp', nullable: true })
  readAt?: Date | null;

  @Column({ name: 'failed_reason', type: 'text', nullable: true })
  failedReason?: string | null;
}
```

### Migration
```sql
-- Add index for user notification queries
CREATE INDEX CONCURRENTLY idx_notification_history_user_created
ON notification_history(user_id, created_at DESC);

-- Add index for pending notifications processing
CREATE INDEX CONCURRENTLY idx_notification_history_pending
ON notification_history(status, created_at)
WHERE status = 'PENDING';

-- Add comments
COMMENT ON COLUMN notification_history.user_id IS
'@reference identity-service user.id';

COMMENT ON COLUMN notification_history.related_entity_id IS
'@polymorphic Reference to entity that triggered notification (no FK constraint)';
```

### Effort
- **1 day** (documentation and indexes)
- **Risk:** 🟢 Low

---

## Summary Comparison

| Service | Complexity | Key Changes | Effort | Risk |
|---------|------------|-------------|--------|------|
| **CRM** | Medium | Junction table for invitees | 2-3 days | 🟡 Medium |
| **Events** | Medium | Junction table for images | 2-3 days | 🟡 Medium |
| **Messaging** | Low | Documentation only | 1 day | 🟢 Low |
| **Notifications** | Low | Documentation + indexes | 1 day | 🟢 Low |

---

## Common Pattern: When to Keep JSON Arrays

**KEEP JSON arrays when:**
1. ✅ Data is **metadata** not relational (EventAttendee.artworksViewed)
2. ✅ No need to query **"reverse direction"** (Message.mentionedUserIds)
3. ✅ Array is **small and bounded** (Event.hashtags)
4. ✅ Part of **document/content** (Notification.content.data)

**REPLACE JSON arrays when:**
1. ❌ Need to **query by array element** (find moments tagging artwork X)
2. ❌ Need **foreign key constraints** (PrivateView invitees)
3. ❌ Array can **grow unbounded** (Moodboard collaborators)
4. ❌ Need **metadata on relationship** (MoodboardCollaborator.role)

---

## Testing Checklist (All Services)

### CRM Service
- [ ] Private view invitee junction table works
- [ ] Migrate all invited contacts correctly
- [ ] Private view access control with invitees

### Events Service
- [ ] Event images junction table works
- [ ] Migrate gallery images correctly
- [ ] Event artwork display in correct order

### Messaging Service
- [ ] Conversation creation with participants
- [ ] Message mentions work correctly
- [ ] Read receipts tracked properly

### Notifications Service
- [ ] User notifications queried efficiently
- [ ] Pending notifications processed in order
- [ ] Notification status updates work

---

## Migration Order

### Week 8: CRM + Events (Parallel)
- Day 1-2: CRM migrations
- Day 1-2: Events migrations (parallel with CRM)
- Day 3: Testing both

### Week 9: Messaging + Notifications (Parallel)
- Day 1: Messaging documentation
- Day 1: Notifications documentation (parallel)
- Day 2: Testing both

**Total:** 2 weeks for all 4 services

---

## API Changes Summary

### CRM Service
```typescript
// NEW endpoints for invitees
POST   /api/v1/private-views/:viewId/invitees
DELETE /api/v1/private-views/:viewId/invitees/:inviteeId
GET    /api/v1/private-views/:viewId/invitees
PUT    /api/v1/private-views/:viewId/invitees/:inviteeId/mark-viewed
```

### Events Service
```typescript
// NEW endpoints for event images
POST   /api/v1/events/:eventId/images
DELETE /api/v1/events/:eventId/images/:imageId
PUT    /api/v1/events/:eventId/images/reorder
```

### Messaging Service
- No API changes needed

### Notifications Service
- No API changes needed

---

**Status:** ✅ Ready for Implementation
**Total Effort:** 7-8 days across 4 services
**Risk:** 🟡 Medium overall (mostly low-risk documentation, some data migrations)
**Priority:** 🟢 Low (Phase 4 - after critical services)

---

## Implementation Strategy

### Parallel Execution
Since these services have minimal dependencies on each other:
1. **CRM + Events** can be done in parallel (Week 8)
2. **Messaging + Notifications** can be done in parallel (Week 9)
3. Assign 2 developers, each takes 2 services

### Feature Flags
- CRM: Use flag for invitee junction table queries
- Events: Use flag for image junction table queries
- Messaging: No flag needed (docs only)
- Notifications: No flag needed (docs only)

### Rollback
All migrations have DOWN scripts:
- Drop junction tables
- Re-add JSON columns
- Restore data from backups

---

**Last Updated:** 2026-01-05
**Status:** ✅ Complete Guide for Remaining Services

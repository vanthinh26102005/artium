# Community Service - Entity Simplification Guide

## Service Overview

**Purpose:** Social features - moments, moodboards, likes, comments, followers, testimonials
**Port:** 3006
**Database:** PostgreSQL (community_db)
**Dependencies:** identity-service, artwork-service

## Current Entities

1. **Moment** - User-shared content (stories)
2. **MomentView** - Moment view tracking
3. **Moodboard** - Curated artwork collections
4. **MoodboardArtwork** - Junction table for moodboards
5. **Like** - Universal polymorphic likes
6. **Comment** - Universal polymorphic comments
7. **Follower** - User follow relationships
8. **Testimonial** - Seller reviews
9. **ActivityFeed** - User activity timeline

## Major Problems & Solutions

### Problem 1: Polymorphic Like/Comment on Artworks

**Current State:**
```typescript
enum LikeableType {
  MOMENT, MOODBOARD, ARTWORK, COMMENT, TESTIMONIAL
}
// Artwork likes stored here, but artwork is in artwork-service!
```

**Solution:** **REMOVE** `ARTWORK` from polymorphic types
- Artwork likes moved to artwork-service (already done in artwork guide)
- Keep likes for community-owned entities only

### Problem 2: JSON Array of Tagged Artworks

**Current State:**
```typescript
class Moment {
  taggedArtworkIds?: string[];  // Can't index, can't join
}
```

**Solution:** Create explicit `MomentTaggedArtwork` junction table

### Problem 3: JSON Array of Collaborators

**Current State:**
```typescript
class Moodboard {
  collaboratorIds?: string[];  // Can't enforce constraints
}
```

**Solution:** Create explicit `MoodboardCollaborator` junction table

---

## Simplified Entity Design

### Entity 1: Moment 🔄 (Moderate Changes)

**Status:** Remove JSON array, add junction table reference

```typescript
import { AbstractEntity, MomentMediaType } from "@app/common";
import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

/**
 * Moment
 * User-shared moments with media (Instagram Stories-like)
 *
 * @service community-service
 * @ownership SOLE
 */
@Entity({ name: 'moments' })
@Index(['userId', 'createdAt'])
@Index(['createdAt'])
@Index(['isArchived', 'expiresAt'])
export class Moment extends AbstractEntity {
  @PrimaryGeneratedColumn('uuid', { name: 'moment_id' })
  id!: string;

  /**
   * User who created moment
   * @reference identity-service user.id
   * @fetchVia identityClient.getUserById(userId)
   */
  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  /**
   * Media file URL (image or video)
   */
  @Column({ name: 'media_url', type: 'varchar', length: 1024 })
  mediaUrl!: string;

  /**
   * Media type (IMAGE, VIDEO)
   */
  @Column({ name: 'media_type', type: 'enum', enum: MomentMediaType })
  mediaType!: MomentMediaType;

  /**
   * Thumbnail URL (for videos)
   */
  @Column({ name: 'thumbnail_url', type: 'varchar', length: 1024, nullable: true })
  thumbnailUrl?: string | null;

  /**
   * Caption text
   */
  @Column({ type: 'text', nullable: true })
  caption?: string | null;

  /**
   * Pinned status (stays at top of profile)
   */
  @Column({ name: 'is_pinned', type: 'boolean', default: false })
  isPinned!: boolean;

  /**
   * Archived status (hidden from feed)
   */
  @Column({ name: 'is_archived', type: 'boolean', default: false })
  isArchived!: boolean;

  /**
   * Expiry timestamp (auto-delete like Instagram stories)
   */
  @Column({ name: 'expires_at', type: 'timestamp', nullable: true })
  expiresAt?: Date | null;

  // ========================================
  // METRICS (Denormalized for performance)
  // ========================================

  /**
   * View count
   * @consistency-model EVENTUAL
   * @updated-by Incremented when MomentView created
   */
  @Column({ name: 'view_count', type: 'int', default: 0 })
  viewCount!: number;

  /**
   * Like count
   * @consistency-model EVENTUAL
   * @updated-by Incremented when Like created (likeableType=MOMENT)
   */
  @Column({ name: 'like_count', type: 'int', default: 0 })
  likeCount!: number;

  /**
   * Comment count
   * @consistency-model EVENTUAL
   * @updated-by Incremented when Comment created (commentableType=MOMENT)
   */
  @Column({ name: 'comment_count', type: 'int', default: 0 })
  commentCount!: number;

  /**
   * Location tag
   */
  @Column({ type: 'varchar', length: 255, nullable: true })
  location?: string | null;

  // ❌ REMOVED: taggedArtworkIds (JSON array)
  // ✅ NOW: Use MomentTaggedArtwork junction table

  /**
   * Hashtags
   */
  @Column({ type: 'jsonb', nullable: true })
  hashtags?: string[] | null;

  /**
   * Video duration in seconds
   */
  @Column({ name: 'duration_seconds', type: 'int', nullable: true })
  durationSeconds?: number | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp with time zone' })
  createdAt!: Date;
}
```

---

### NEW Entity: MomentTaggedArtwork 🆕

**Status:** Replace JSON array with junction table

```typescript
import { CreateDateColumn, Entity, Index, PrimaryColumn } from "typeorm";

/**
 * MomentTaggedArtwork
 * Junction table linking moments to tagged artworks
 *
 * @service community-service
 * @ownership SOLE
 */
@Entity({ name: 'moment_tagged_artworks' })
@Index(['momentId', 'artworkId'], { unique: true })
@Index(['artworkId'])
@Index(['momentId', 'displayOrder'])
export class MomentTaggedArtwork {
  /**
   * Moment ID
   * @reference community-service Moment.id (same service)
   */
  @PrimaryColumn({ name: 'moment_id', type: 'uuid' })
  momentId!: string;

  /**
   * Tagged artwork ID
   * @reference artwork-service Artwork.id
   * @fetchVia artworkClient.getArtwork(artworkId)
   */
  @PrimaryColumn({ name: 'artwork_id', type: 'uuid' })
  artworkId!: string;

  /**
   * Display order (for multiple tagged artworks)
   */
  @Column({ name: 'display_order', type: 'smallint', default: 0 })
  displayOrder?: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp with time zone' })
  createdAt!: Date;
}
```

---

### Entity 2: Moodboard 🔄 (Moderate Changes)

**Status:** Remove collaborator JSON array, add junction table

```typescript
import { AbstractEntity } from "@app/common";
import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

/**
 * Moodboard
 * User-curated collections of artworks (Pinterest-like)
 *
 * @service community-service
 * @ownership SOLE
 */
@Entity({ name: 'moodboards' })
@Index(['userId', 'isPrivate'])
@Index(['userId', 'createdAt'])
export class Moodboard extends AbstractEntity {
  @PrimaryGeneratedColumn('uuid', { name: 'moodboard_id' })
  id!: string;

  /**
   * User who created moodboard
   * @reference identity-service user.id
   * @fetchVia identityClient.getUserById(userId)
   */
  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  /**
   * Moodboard title
   */
  @Column({ type: 'varchar', length: 255 })
  title!: string;

  /**
   * Moodboard description
   */
  @Column({ type: 'text', nullable: true })
  description?: string | null;

  /**
   * Cover image URL
   */
  @Column({ name: 'cover_image_url', type: 'varchar', length: 1024, nullable: true })
  coverImageUrl?: string | null;

  /**
   * Privacy status
   */
  @Column({ name: 'is_private', type: 'boolean', default: false })
  isPrivate!: boolean;

  // ========================================
  // METRICS
  // ========================================

  /**
   * Artwork count
   * @consistency-model STRONG
   * @updated-by In transaction when MoodboardArtwork created/deleted
   */
  @Column({ name: 'artwork_count', type: 'int', default: 0 })
  artworkCount!: number;

  /**
   * Like count
   * @consistency-model EVENTUAL
   */
  @Column({ name: 'like_count', type: 'int', default: 0 })
  likeCount!: number;

  /**
   * View count
   * @consistency-model EVENTUAL
   */
  @Column({ name: 'view_count', type: 'int', default: 0 })
  viewCount!: number;

  /**
   * Share count
   * @consistency-model EVENTUAL
   */
  @Column({ name: 'share_count', type: 'int', default: 0 })
  shareCount!: number;

  /**
   * Collaborative status
   */
  @Column({ name: 'is_collaborative', type: 'boolean', default: false })
  isCollaborative!: boolean;

  // ❌ REMOVED: collaboratorIds (JSON array)
  // ✅ NOW: Use MoodboardCollaborator junction table

  /**
   * Organization tags
   */
  @Column({ type: 'jsonb', nullable: true })
  tags?: string[] | null;

  /**
   * Display order (for sorting user's moodboards)
   */
  @Column({ name: 'display_order', type: 'int', default: 0 })
  displayOrder!: number;
}
```

---

### NEW Entity: MoodboardCollaborator 🆕

**Status:** Replace JSON array with junction table

```typescript
import { Column, CreateDateColumn, Entity, Index, PrimaryColumn } from "typeorm";

/**
 * MoodboardCollaborator
 * Junction table for collaborative moodboards
 *
 * @service community-service
 * @ownership SOLE
 */
@Entity({ name: 'moodboard_collaborators' })
@Index(['moodboardId', 'userId'], { unique: true })
@Index(['userId'])
export class MoodboardCollaborator {
  /**
   * Moodboard ID
   * @reference community-service Moodboard.id (same service)
   */
  @PrimaryColumn({ name: 'moodboard_id', type: 'uuid' })
  moodboardId!: string;

  /**
   * Collaborator user ID
   * @reference identity-service user.id
   * @fetchVia identityClient.getUserById(userId)
   */
  @PrimaryColumn({ name: 'user_id', type: 'uuid' })
  userId!: string;

  /**
   * Collaborator role (EDITOR, VIEWER)
   */
  @Column({ name: 'role', type: 'varchar', length: 50, default: 'EDITOR' })
  role!: string;

  /**
   * Permission to add/remove artworks
   */
  @Column({ name: 'can_edit', type: 'boolean', default: true })
  canEdit!: boolean;

  /**
   * Permission to invite other collaborators
   */
  @Column({ name: 'can_invite', type: 'boolean', default: false })
  canInvite!: boolean;

  /**
   * When user was invited
   */
  @Column({ name: 'invited_at', type: 'timestamp' })
  invitedAt!: Date;

  /**
   * Who invited this collaborator
   * @reference identity-service user.id
   */
  @Column({ name: 'invited_by', type: 'uuid' })
  invitedBy!: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp with time zone' })
  createdAt!: Date;
}
```

---

### Entity 3: MoodboardArtwork 🔄 (Improve Documentation)

**Status:** Already has junction table, improve docs and remove excessive caching

**BEFORE:**
```typescript
class MoodboardArtwork {
  artworkId: string;
  artworkTitle: string;        // Cached
  artworkImageUrl: string;     // Cached
  artworkPrice: string;        // Cached
  artworkSellerId: string;     // Cached
  availabilityStatus: string;  // Cached
  // ... many more cached fields
}
```

**AFTER:**
```typescript
import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from "typeorm";
import { Moodboard } from "./moodboards.entity";

/**
 * MoodboardArtwork
 * Junction table linking artworks to moodboards
 *
 * @service community-service
 * @ownership SOLE
 */
@Entity({ name: 'moodboard_artworks' })
@Index(['moodboardId', 'artworkId'], { unique: true })
@Index(['artworkId'])
@Index(['moodboardId', 'displayOrder'])
export class MoodboardArtwork {
  /**
   * Moodboard ID
   * @reference community-service Moodboard.id (same service)
   */
  @PrimaryColumn({ name: 'moodboard_id', type: 'uuid' })
  moodboardId!: string;

  /**
   * Artwork ID
   * @reference artwork-service Artwork.id
   * @fetchVia artworkClient.getArtwork(artworkId)
   */
  @PrimaryColumn({ name: 'artwork_id', type: 'uuid' })
  artworkId!: string;

  /**
   * Display order in moodboard
   */
  @Column({ name: 'display_order', type: 'int', default: 0 })
  displayOrder!: number;

  /**
   * User's personal notes about this artwork
   */
  @Column({ type: 'text', nullable: true })
  notes?: string | null;

  /**
   * Custom tags for organization within moodboard
   */
  @Column({ type: 'jsonb', nullable: true })
  tags?: string[] | null;

  /**
   * Favorite status within this moodboard
   */
  @Column({ name: 'is_favorite', type: 'boolean', default: false })
  isFavorite!: boolean;

  // ========================================
  // MINIMAL CACHING (Only for sorting/filtering)
  // ========================================

  /**
   * Cached artwork title for search/display
   * @cache-type refreshable
   * @refresh-trigger When artwork is added or on daily sync
   */
  @Column({ name: 'artwork_title', type: 'varchar', length: 500, nullable: true })
  artworkTitle?: string | null;

  /**
   * Cached artwork image for grid display
   * @cache-type refreshable
   */
  @Column({ name: 'artwork_image_url', type: 'varchar', length: 1024, nullable: true })
  artworkImageUrl?: string | null;

  /**
   * Cached seller ID for filtering "artworks by this seller"
   * @cache-type denormalized
   * @source Artwork.sellerId
   */
  @Column({ name: 'artwork_seller_id', type: 'uuid', nullable: true })
  artworkSellerId?: string | null;

  // ❌ REMOVED excessive caching:
  // - artworkPrice (fetch from artwork-service)
  // - artworkDescription (fetch when needed)
  // - availabilityStatus (fetch from artwork-service)
  // - viewCount, hasInquired, wasPurchased (not needed here)

  @CreateDateColumn({ name: 'created_at', type: 'timestamp with time zone' })
  createdAt!: Date;

  /**
   * TypeORM relationship (same service)
   */
  @ManyToOne(() => Moodboard, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'moodboard_id' })
  moodboard?: Moodboard;
}
```

---

### Entity 4: Like 🔄 (Remove ARTWORK Type)

**Status:** Remove cross-service polymorphism

**BEFORE:**
```typescript
enum LikeableType {
  MOMENT = 'MOMENT',
  MOODBOARD = 'MOODBOARD',
  ARTWORK = 'ARTWORK',      // ❌ Cross-service!
  COMMENT = 'COMMENT',
  TESTIMONIAL = 'TESTIMONIAL'
}
```

**AFTER:**
```typescript
import { AbstractEntity } from "@app/common";
import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

/**
 * Polymorphic type for likeable entities
 * Only includes entities owned by community-service
 */
export enum LikeableType {
  MOMENT = 'MOMENT',
  MOODBOARD = 'MOODBOARD',
  COMMENT = 'COMMENT',
  TESTIMONIAL = 'TESTIMONIAL'
  // ❌ REMOVED: ARTWORK (moved to artwork-service)
}

/**
 * Like
 * Universal like system for community-owned entities
 *
 * @service community-service
 * @ownership SOLE
 * @polymorphic Only likes entities within this service
 */
@Entity({ name: 'likes' })
@Index(['userId', 'likeableType', 'likeableId'], { unique: true })
@Index(['likeableType', 'likeableId', 'createdAt'])
@Index(['userId', 'createdAt'])
export class Like extends AbstractEntity {
  @PrimaryGeneratedColumn('uuid', { name: 'like_id' })
  id!: string;

  /**
   * User who liked
   * @reference identity-service user.id
   * @fetchVia identityClient.getUserById(userId)
   */
  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  /**
   * Type of liked entity
   * @polymorphic Within community-service only
   */
  @Column({
    name: 'likeable_type',
    type: 'enum',
    enum: LikeableType,
    comment: 'Type of entity being liked (community-service entities only)'
  })
  likeableType!: LikeableType;

  /**
   * ID of liked entity
   * @polymorphic
   * - MOMENT → Moment.id
   * - MOODBOARD → Moodboard.id
   * - COMMENT → Comment.id
   * - TESTIMONIAL → Testimonial.id
   */
  @Column({ name: 'likeable_id', type: 'uuid' })
  likeableId!: string;

  /**
   * Owner of liked content (for notifications)
   * @reference identity-service user.id
   */
  @Column({ name: 'content_owner_id', type: 'uuid', nullable: true })
  contentOwnerId?: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp with time zone' })
  createdAt!: Date;
}
```

---

### Entity 5: Comment 🔄 (Remove ARTWORK Type)

**Status:** Remove cross-service polymorphism

```typescript
import { AbstractEntity } from "@app/common";
import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

/**
 * Polymorphic type for commentable entities
 * Only includes entities owned by community-service
 */
export enum CommentableType {
  MOMENT = 'MOMENT',
  MOODBOARD = 'MOODBOARD',
  TESTIMONIAL = 'TESTIMONIAL'
  // ❌ REMOVED: ARTWORK (moved to artwork-service)
}

/**
 * Comment
 * Universal comment system for community-owned entities
 *
 * @service community-service
 * @ownership SOLE
 * @polymorphic Only comments on entities within this service
 */
@Entity({ name: 'comments' })
@Index(['commentableType', 'commentableId', 'createdAt'])
@Index(['userId', 'createdAt'])
@Index(['parentCommentId'])
export class Comment extends AbstractEntity {
  @PrimaryGeneratedColumn('uuid', { name: 'comment_id' })
  id!: string;

  /**
   * User who commented
   * @reference identity-service user.id
   */
  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  /**
   * Type of commented entity
   * @polymorphic Within community-service only
   */
  @Column({
    name: 'commentable_type',
    type: 'enum',
    enum: CommentableType
  })
  commentableType!: CommentableType;

  /**
   * ID of commented entity
   * @polymorphic
   * - MOMENT → Moment.id
   * - MOODBOARD → Moodboard.id
   * - TESTIMONIAL → Testimonial.id
   */
  @Column({ name: 'commentable_id', type: 'uuid' })
  commentableId!: string;

  /**
   * Parent comment for nested replies
   * @reference Comment.id (same table)
   */
  @Column({ name: 'parent_comment_id', type: 'uuid', nullable: true })
  parentCommentId?: string | null;

  /**
   * Comment text content
   */
  @Column({ type: 'text' })
  content!: string;

  /**
   * Optional media attachment
   */
  @Column({ name: 'media_url', type: 'varchar', length: 1024, nullable: true })
  mediaUrl?: string | null;

  /**
   * Mentioned user IDs
   * @reference identity-service user.id[]
   */
  @Column({ name: 'mentioned_user_ids', type: 'jsonb', nullable: true })
  mentionedUserIds?: string[] | null;

  /**
   * Like count
   * @consistency-model EVENTUAL
   */
  @Column({ name: 'like_count', type: 'int', default: 0 })
  likeCount!: number;

  /**
   * Reply count
   * @consistency-model EVENTUAL
   */
  @Column({ name: 'reply_count', type: 'int', default: 0 })
  replyCount!: number;

  @Column({ name: 'is_edited', type: 'boolean', default: false })
  isEdited!: boolean;

  @Column({ name: 'edited_at', type: 'timestamp', nullable: true })
  editedAt?: Date | null;

  @Column({ name: 'is_deleted', type: 'boolean', default: false })
  isDeleted!: boolean;

  @Column({ name: 'deleted_at', type: 'timestamp', nullable: true })
  deletedAt?: Date | null;

  @Column({ name: 'is_flagged', type: 'boolean', default: false })
  isFlagged!: boolean;

  /**
   * Owner of commented content (for notifications)
   * @reference identity-service user.id
   */
  @Column({ name: 'content_owner_id', type: 'uuid', nullable: true })
  contentOwnerId?: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp with time zone' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp with time zone' })
  updatedAt!: Date;
}
```

---

### Entity 6: Follower ✅ (No Changes)

**Status:** Already well-designed

```typescript
import { Column, CreateDateColumn, Entity, Index, PrimaryColumn } from "typeorm";

/**
 * Follower
 * Follow relationships between users
 *
 * @service community-service
 * @ownership SOLE
 */
@Entity({ name: 'followers' })
@Index(['followingUserId', 'followedUserId'], { unique: true })
@Index(['followedUserId', 'createdAt'])
@Index(['followingUserId', 'createdAt'])
export class Follower {
  /**
   * User initiating follow (follower)
   * @reference identity-service user.id
   */
  @PrimaryColumn('uuid', { name: 'following_user_id' })
  followingUserId!: string;

  /**
   * User being followed
   * @reference identity-service user.id
   */
  @PrimaryColumn({ name: 'followed_user_id', type: 'uuid' })
  followedUserId!: string;

  @Column({ name: 'is_mutual', type: 'boolean', default: false })
  isMutual!: boolean;

  @Column({ name: 'notify_on_posts', type: 'boolean', default: true })
  notifyOnPosts!: boolean;

  @Column({ name: 'notify_on_events', type: 'boolean', default: true })
  notifyOnEvents!: boolean;

  @Column({ name: 'follow_source', type: 'varchar', length: 50, nullable: true })
  followSource?: string | null;

  @CreateDateColumn({ type: 'timestamp with time zone', name: 'created_at' })
  createdAt!: Date;
}
```

---

## Data Migration Strategy

### Migration 1: Remove Artwork Likes/Comments

```sql
-- These were already migrated to artwork-service
-- Just clean up any remaining records

DELETE FROM likes WHERE likeable_type = 'ARTWORK';
DELETE FROM comments WHERE commentable_type = 'ARTWORK';

-- Update enum types (remove ARTWORK)
ALTER TYPE likeable_type RENAME TO likeable_type_old;
CREATE TYPE likeable_type AS ENUM ('MOMENT', 'MOODBOARD', 'COMMENT', 'TESTIMONIAL');
ALTER TABLE likes ALTER COLUMN likeable_type TYPE likeable_type USING likeable_type::text::likeable_type;
DROP TYPE likeable_type_old;

ALTER TYPE commentable_type RENAME TO commentable_type_old;
CREATE TYPE commentable_type AS ENUM ('MOMENT', 'MOODBOARD', 'TESTIMONIAL');
ALTER TABLE comments ALTER COLUMN commentable_type TYPE commentable_type USING commentable_type::text::commentable_type;
DROP TYPE commentable_type_old;
```

### Migration 2: Create MomentTaggedArtwork Junction Table

```sql
-- Create new junction table
CREATE TABLE moment_tagged_artworks (
  moment_id UUID NOT NULL,
  artwork_id UUID NOT NULL,
  display_order SMALLINT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  PRIMARY KEY (moment_id, artwork_id)
);

CREATE INDEX idx_moment_tagged_artworks_artwork ON moment_tagged_artworks(artwork_id);
CREATE INDEX idx_moment_tagged_artworks_moment_order ON moment_tagged_artworks(moment_id, display_order);

-- Migrate data from JSON array
INSERT INTO moment_tagged_artworks (moment_id, artwork_id, display_order, created_at)
SELECT
  m.moment_id,
  unnest(m.tagged_artwork_ids::uuid[]) as artwork_id,
  generate_series(0, array_length(m.tagged_artwork_ids, 1) - 1) as display_order,
  m.created_at
FROM moments m
WHERE m.tagged_artwork_ids IS NOT NULL;

-- Drop old column
ALTER TABLE moments DROP COLUMN tagged_artwork_ids;
```

### Migration 3: Create MoodboardCollaborator Junction Table

```sql
-- Create new junction table
CREATE TABLE moodboard_collaborators (
  moodboard_id UUID NOT NULL,
  user_id UUID NOT NULL,
  role VARCHAR(50) DEFAULT 'EDITOR',
  can_edit BOOLEAN DEFAULT TRUE,
  can_invite BOOLEAN DEFAULT FALSE,
  invited_at TIMESTAMP NOT NULL DEFAULT NOW(),
  invited_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  PRIMARY KEY (moodboard_id, user_id)
);

CREATE INDEX idx_moodboard_collaborators_user ON moodboard_collaborators(user_id);

-- Migrate data from JSON array
INSERT INTO moodboard_collaborators (moodboard_id, user_id, invited_by, invited_at)
SELECT
  m.moodboard_id,
  unnest(m.collaborator_ids::uuid[]) as user_id,
  m.user_id as invited_by,  -- Owner is the one who invited
  m.created_at as invited_at
FROM moodboards m
WHERE m.collaborator_ids IS NOT NULL AND m.is_collaborative = TRUE;

-- Drop old column
ALTER TABLE moodboards DROP COLUMN collaborator_ids;
```

### Migration 4: Clean Up MoodboardArtwork Caching

```sql
-- Remove excessive cached fields
ALTER TABLE moodboard_artworks
DROP COLUMN IF EXISTS artwork_price,
DROP COLUMN IF EXISTS artwork_description,
DROP COLUMN IF EXISTS availability_status,
DROP COLUMN IF EXISTS view_count,
DROP COLUMN IF EXISTS has_inquired,
DROP COLUMN IF EXISTS was_purchased;

-- Add comments to remaining cached fields
COMMENT ON COLUMN moodboard_artworks.artwork_title IS
'Refreshable cache - updated when artwork added or on daily sync';

COMMENT ON COLUMN moodboard_artworks.artwork_image_url IS
'Refreshable cache - for grid display performance';

COMMENT ON COLUMN moodboard_artworks.artwork_seller_id IS
'Denormalized from Artwork.sellerId - for filtering by seller';
```

---

## API Endpoint Changes

### Removed Endpoints (Moved to artwork-service)

```typescript
// ❌ REMOVED from community-service
POST   /api/v1/artworks/:id/like
DELETE /api/v1/artworks/:id/like
GET    /api/v1/artworks/:id/likes
POST   /api/v1/artworks/:id/comments
GET    /api/v1/artworks/:id/comments
```

### New Endpoints (Junction Tables)

```typescript
// Moment tagged artworks
POST   /api/v1/moments/:momentId/tag-artwork
DELETE /api/v1/moments/:momentId/artworks/:artworkId
GET    /api/v1/moments/:momentId/tagged-artworks

// Moodboard collaborators
POST   /api/v1/moodboards/:moodboardId/collaborators
DELETE /api/v1/moodboards/:moodboardId/collaborators/:userId
GET    /api/v1/moodboards/:moodboardId/collaborators
PUT    /api/v1/moodboards/:moodboardId/collaborators/:userId/role
```

---

## Service Layer Implementation

### MomentService - Tag Artwork

```typescript
@Injectable()
export class MomentService {
  constructor(
    @InjectRepository(Moment)
    private readonly momentRepo: Repository<Moment>,
    @InjectRepository(MomentTaggedArtwork)
    private readonly taggedArtworkRepo: Repository<MomentTaggedArtwork>,
    private readonly artworkClient: ArtworkClient,
  ) {}

  async tagArtwork(momentId: string, artworkId: string): Promise<void> {
    // Validate artwork exists
    const artwork = await this.artworkClient.getArtwork(artworkId);
    if (!artwork) {
      throw new Error('Artwork not found');
    }

    // Create junction record
    await this.taggedArtworkRepo.save({
      momentId,
      artworkId,
      displayOrder: await this.getNextDisplayOrder(momentId),
    });
  }

  async getTaggedArtworks(momentId: string): Promise<Artwork[]> {
    // Get junction records
    const tagged = await this.taggedArtworkRepo.find({
      where: { momentId },
      order: { displayOrder: 'ASC' },
    });

    // Batch fetch artworks
    const artworkIds = tagged.map(t => t.artworkId);
    const artworks = await this.artworkClient.getArtworksByIds(artworkIds);

    // Return in correct order
    return artworkIds
      .map(id => artworks.find(a => a.id === id))
      .filter(a => a !== undefined);
  }
}
```

---

## Testing Checklist

### Unit Tests
- [ ] MomentTaggedArtwork creation
- [ ] MoodboardCollaborator permissions
- [ ] Like entity without ARTWORK type
- [ ] Comment entity without ARTWORK type

### Integration Tests
- [ ] Tag artwork in moment → verify junction record created
- [ ] Add collaborator to moodboard → verify permissions work
- [ ] Like moment → verify counter incremented
- [ ] Delete moment → verify tagged artworks cascade deleted

### Migration Tests
- [ ] Migrate tagged artworks from JSON to junction table
- [ ] Migrate collaborators from JSON to junction table
- [ ] Remove artwork likes/comments → verify deleted
- [ ] Verify no data loss

### Performance Tests
- [ ] Load moment with tagged artworks < 300ms
- [ ] Load moodboard with artworks < 400ms
- [ ] Get user's moodboards < 200ms

---

## Summary

### What Changed
1. 🔄 **REMOVED** ARTWORK from Like/Comment polymorphic types
2. 🆕 **CREATED** MomentTaggedArtwork junction table
3. 🆕 **CREATED** MoodboardCollaborator junction table
4. 🔄 **CLEANED** Excessive caching in MoodboardArtwork
5. ✅ **IMPROVED** Documentation for all entities

### What Stayed the Same
- Follower relationships
- Testimonial functionality
- Activity feed
- Core like/comment logic for community entities

### Benefits
- **Service Autonomy** - No cross-service polymorphism
- **Better Queries** - Can join junction tables, proper indexes
- **Data Integrity** - Foreign key constraints, no orphaned JSON references
- **Clearer Ownership** - Community service owns community features only

### Effort Required
- **Migration:** 5-6 days (includes testing)
- **Risk:** 🔴 High (data migration, enum changes)
- **Priority:** 🔴 High (after artwork-service)

---

**Status:** ✅ Ready for Implementation
**Effort:** 5-6 days
**Risk:** 🔴 High (requires careful data migration)
**Priority:** 🔴 High (Phase 3 - after artwork-service migration)

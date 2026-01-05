# Artwork Service - Entity Simplification Guide

## Service Overview

**Purpose:** Artwork inventory management, organization, and catalog
**Port:** 3003
**Database:** PostgreSQL (artwork_db)
**Dependencies:** identity-service (for seller profile references)

## Current Entities

1. **Artwork** - Artworks listed for sale
2. **ArtworkFolder** - Hierarchical folder organization
3. **Tag** - Tagging system for artwork categorization

## Problems Identified

### Problem 1: Artwork Likes Live in community-service

**Current State:**
- Artwork likes are stored in `community-service.likes` table with `likeableType = 'ARTWORK'`
- This creates cross-service dependency for a core feature
- Artwork service can't efficiently query "most liked artworks"

**Issues:**
- Violates service autonomy
- Requires HTTP call to community-service to get like counts
- Can't join artworks with their likes in SQL
- Unclear ownership

### Problem 2: Artwork Comments Live in community-service

**Current State:**
- Artwork comments are stored in `community-service.comments` table with `commentableType = 'ARTWORK'`

**Issues:**
- Same problems as likes
- Comments/reviews are core to artwork discovery
- Should be owned by artwork-service

### Problem 3: No TypeORM Relationship on sellerId

**Current State:**
```typescript
class Artwork {
  @Column({ name: "seller_id", type: "uuid" })
  sellerId!: string;  // Just a string, no relationship
}
```

**Issues:**
- While this is actually CORRECT (cross-service reference), it's not documented
- Developers might try to add `@ManyToOne` incorrectly

### Problem 4: ManyToMany Relationship with Tags Using JoinTable

**Current State:**
```typescript
class Artwork {
  @ManyToMany(() => Tag, { cascade: true })
  @JoinTable({
    name: "artwork_tags",
    joinColumn: { name: "artwork_id" },
    inverseJoinColumn: { name: "tag_id" },
  })
  tags?: Tag[];
}
```

**Issues:**
- This is actually fine for same-service relationship
- But the `cascade: true` might cause unintended deletions
- Junction table should be explicit entity for better control

## Simplified Entity Design

### NEW Entity: ArtworkLike 🆕

**Status:** Move from community-service

**File:** `apps/artwork-service/src/domain/entities/artwork-like.entity.ts`

```typescript
import { AbstractEntity } from "@app/common";
import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

/**
 * ArtworkLike
 * User likes on artworks
 *
 * @service artwork-service
 * @ownership SOLE - Moved from community-service
 * @migration Migrated from community_service.likes WHERE likeable_type = 'ARTWORK'
 */
@Entity({ name: 'artwork_likes' })
@Index(['userId', 'artworkId'], { unique: true })
@Index(['artworkId', 'createdAt'])
@Index(['sellerId', 'createdAt'])
@Index(['userId', 'createdAt'])
export class ArtworkLike extends AbstractEntity {
  @PrimaryGeneratedColumn('uuid', { name: 'like_id' })
  id!: string;

  /**
   * User who liked the artwork
   * @reference identity-service user.id
   */
  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  /**
   * Artwork that was liked
   * @reference artwork-service Artwork.id (same service)
   */
  @Column({ name: 'artwork_id', type: 'uuid' })
  artworkId!: string;

  /**
   * Seller who owns the artwork (denormalized for querying)
   * @reference identity-service SellerProfile.profileId
   * @denormalized from Artwork.sellerId
   */
  @Column({ name: 'seller_id', type: 'uuid' })
  sellerId!: string;

  /**
   * When the like was created
   */
  @CreateDateColumn({ name: 'created_at', type: 'timestamp with time zone' })
  createdAt!: Date;
}
```

**Why This is Better:**
- Artwork service owns artwork likes (clear responsibility)
- Can efficiently query: "most liked artworks this week"
- Can join artworks with likes in SQL
- Denormalized `sellerId` allows: "seller's most liked artwork"

---

### NEW Entity: ArtworkComment 🆕

**Status:** Move from community-service

**File:** `apps/artwork-service/src/domain/entities/artwork-comment.entity.ts`

```typescript
import { AbstractEntity } from "@app/common";
import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

/**
 * ArtworkComment
 * User comments/reviews on artworks
 *
 * @service artwork-service
 * @ownership SOLE - Moved from community-service
 * @migration Migrated from community_service.comments WHERE commentable_type = 'ARTWORK'
 */
@Entity({ name: 'artwork_comments' })
@Index(['artworkId', 'createdAt'])
@Index(['artworkId', 'parentCommentId'])
@Index(['userId', 'createdAt'])
@Index(['sellerId'])
@Index(['isDeleted', 'createdAt'])
export class ArtworkComment extends AbstractEntity {
  @PrimaryGeneratedColumn('uuid', { name: 'comment_id' })
  id!: string;

  /**
   * User who commented
   * @reference identity-service user.id
   */
  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  /**
   * Artwork being commented on
   * @reference artwork-service Artwork.id (same service)
   */
  @Column({ name: 'artwork_id', type: 'uuid' })
  artworkId!: string;

  /**
   * Seller who owns the artwork (denormalized for notifications)
   * @reference identity-service SellerProfile.profileId
   * @denormalized from Artwork.sellerId
   */
  @Column({ name: 'seller_id', type: 'uuid' })
  sellerId!: string;

  /**
   * Parent comment for nested replies
   * @reference ArtworkComment.id (same table)
   * Null = top-level comment
   */
  @Column({ name: 'parent_comment_id', type: 'uuid', nullable: true })
  parentCommentId?: string | null;

  /**
   * Comment text content
   */
  @Column({ type: 'text' })
  content!: string;

  /**
   * Optional media attachment URL
   */
  @Column({ name: 'media_url', type: 'varchar', length: 1024, nullable: true })
  mediaUrl?: string | null;

  /**
   * Mentioned user IDs in this comment
   * @reference identity-service user.id[]
   */
  @Column({ name: 'mentioned_user_ids', type: 'jsonb', nullable: true })
  mentionedUserIds?: string[] | null;

  /**
   * Number of likes on this comment
   *
   * @consistency-model EVENTUAL
   * @updated-by Incremented when ArtworkCommentLike created
   * @reconciliation Periodic reconciliation job
   */
  @Column({ name: 'like_count', type: 'int', default: 0 })
  likeCount!: number;

  /**
   * Number of replies to this comment
   *
   * @consistency-model EVENTUAL
   * @updated-by Incremented when reply (parent_comment_id = this.id) is created
   */
  @Column({ name: 'reply_count', type: 'int', default: 0 })
  replyCount!: number;

  /**
   * Whether comment has been edited
   */
  @Column({ name: 'is_edited', type: 'boolean', default: false })
  isEdited!: boolean;

  /**
   * When comment was last edited
   */
  @Column({ name: 'edited_at', type: 'timestamp', nullable: true })
  editedAt?: Date | null;

  /**
   * Soft delete flag
   */
  @Column({ name: 'is_deleted', type: 'boolean', default: false })
  isDeleted!: boolean;

  /**
   * When comment was deleted
   */
  @Column({ name: 'deleted_at', type: 'timestamp', nullable: true })
  deletedAt?: Date | null;

  /**
   * Flagged for moderation
   */
  @Column({ name: 'is_flagged', type: 'boolean', default: false })
  isFlagged!: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp with time zone' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp with time zone' })
  updatedAt!: Date;
}
```

---

### NEW Entity: ArtworkCommentLike 🆕

**Status:** Create new (for liking comments)

**File:** `apps/artwork-service/src/domain/entities/artwork-comment-like.entity.ts`

```typescript
import { AbstractEntity } from "@app/common";
import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

/**
 * ArtworkCommentLike
 * Likes on artwork comments
 *
 * @service artwork-service
 * @ownership SOLE
 */
@Entity({ name: 'artwork_comment_likes' })
@Index(['userId', 'commentId'], { unique: true })
@Index(['commentId', 'createdAt'])
export class ArtworkCommentLike extends AbstractEntity {
  @PrimaryGeneratedColumn('uuid', { name: 'like_id' })
  id!: string;

  /**
   * User who liked the comment
   * @reference identity-service user.id
   */
  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  /**
   * Comment that was liked
   * @reference artwork-service ArtworkComment.id (same service)
   */
  @Column({ name: 'comment_id', type: 'uuid' })
  commentId!: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp with time zone' })
  createdAt!: Date;
}
```

---

### Entity 1: Artwork 🔄 (Moderate Changes)

**Status:** Add documentation, update relationships

**File:** `apps/artwork-service/src/domain/entities/artworks.entity.ts`

```typescript
import { AbstractEntity, ArtworkImage, ArtworkStatus, Dimensions, Weight } from "@app/common";
import { Column, Entity, Index, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { ArtworkFolder } from "./artwork-folder.entity";

/**
 * Artwork
 * Artworks listed for sale or exhibition on the platform
 *
 * @service artwork-service
 * @ownership SOLE - This is the source of truth for artwork data
 */
@Entity({ name: "artworks" })
@Index(['sellerId', 'status'])
@Index(['sellerId', 'isPublished', 'createdAt'])
@Index(['status', 'isPublished'])
@Index(['createdAt'])
export class Artwork extends AbstractEntity {
  /**
   * Primary identifier
   */
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  /**
   * Seller who owns this artwork
   * @reference identity-service SellerProfile.profileId
   * @fetchVia identityClient.getSellerProfile(sellerId)
   */
  @Column({ name: "seller_id", type: "uuid" })
  sellerId!: string;

  /**
   * Artwork title
   */
  @Column({ type: "varchar", length: 100 })
  title!: string;

  /**
   * Detailed description (supports markdown)
   */
  @Column({ type: "varchar", nullable: true, length: 5000 })
  description?: string;

  /**
   * Year artwork was created
   */
  @Column({ name: "creation_year", type: "smallint", nullable: true })
  creationYear?: number;

  /**
   * Edition information (e.g., "5/100" for limited editions)
   */
  @Column({ name: "edition_run", type: "varchar", length: 24, nullable: true })
  editionRun?: string;

  /**
   * Physical dimensions
   * JSON: { height: number, width: number, depth?: number, unit: 'cm'|'in' }
   */
  @Column({ type: "jsonb", nullable: true })
  dimensions?: Dimensions;

  /**
   * Weight
   * JSON: { value: number, unit: 'kg'|'lbs' }
   */
  @Column({ type: "jsonb", nullable: true })
  weight?: Weight;

  /**
   * Materials and media used
   */
  @Column({ type: "varchar", length: 80, nullable: true })
  materials?: string;

  /**
   * Physical location of artwork
   */
  @Column({ type: "varchar", length: 255, nullable: true })
  location?: string;

  /**
   * Sale price (in cents or decimal based on currency)
   */
  @Column({ type: "decimal", precision: 12, scale: 2, nullable: true })
  price?: string;

  /**
   * Currency code (ISO 4217: USD, EUR, GBP, etc.)
   */
  @Column({ type: "varchar", length: 3, nullable: true, default: 'USD' })
  currency?: string;

  /**
   * Available quantity (for prints/editions)
   */
  @Column({ type: "int", default: 1 })
  quantity!: number;

  /**
   * Lifecycle status (DRAFT, PUBLISHED, SOLD, ARCHIVED)
   */
  @Column({ type: "enum", enum: ArtworkStatus, default: ArtworkStatus.DRAFT })
  status!: ArtworkStatus;

  /**
   * Public visibility flag
   */
  @Column({ name: "is_published", type: "boolean", default: false })
  isPublished!: boolean;

  /**
   * Array of artwork images
   * JSON array: [{ url: string, thumbnailUrl?: string, order: number, caption?: string }]
   */
  @Column({ type: "jsonb", nullable: true })
  images?: ArtworkImage[];

  /**
   * Relationship to folder (same service - OK to use TypeORM)
   * @relationship Many-to-one within same service
   */
  @ManyToOne(() => ArtworkFolder, (folder) => folder.artworks, {
    onDelete: "SET NULL",
    nullable: true,
  })
  folder?: ArtworkFolder;

  /**
   * Folder ID for direct access
   * @reference artwork-service ArtworkFolder.id (same service)
   */
  @Column({ name: "folder_id", type: "uuid", nullable: true })
  folderId?: string | null;

  // ========================================
  // METRICS (Denormalized for performance)
  // ========================================

  /**
   * Number of times this artwork has been viewed
   *
   * @consistency-model EVENTUAL
   * @updated-by Incremented on artwork page view
   * @reconciliation Not critical - view counts can drift
   */
  @Column({ name: "view_count", type: "int", default: 0 })
  viewCount!: number;

  /**
   * Number of likes on this artwork
   *
   * @consistency-model EVENTUAL
   * @updated-by Incremented when ArtworkLike created
   * @reconciliation Daily reconciliation job
   */
  @Column({ name: "like_count", type: "int", default: 0 })
  likeCount!: number;

  /**
   * Number of comments on this artwork
   *
   * @consistency-model EVENTUAL
   * @updated-by Incremented when ArtworkComment created
   * @reconciliation Daily reconciliation job
   */
  @Column({ name: "comment_count", type: "int", default: 0 })
  commentCount!: number;

  /**
   * Number of times this artwork was added to moodboards
   *
   * @consistency-model EVENTUAL
   * @updated-by community-service via HTTP callback
   * @reconciliation Weekly reconciliation
   */
  @Column({ name: "moodboard_count", type: "int", default: 0 })
  moodboardCount!: number;

  // ========================================
  // REMOVED RELATIONSHIP
  // ========================================

  // ❌ REMOVED: tags relationship with @JoinTable
  // Tags are now managed via explicit ArtworkTag junction entity
}
```

**Key Changes:**
1. ✅ **ADDED** `folderId` column for direct access
2. ✅ **ADDED** Denormalized counters (likeCount, commentCount) with consistency docs
3. ✅ **ADDED** Comprehensive reference documentation
4. ✅ **REMOVED** `@ManyToMany` tags relationship (replaced with explicit junction)
5. ✅ **ADDED** Better indexes for published artworks

---

### NEW Entity: ArtworkTag 🆕 (Junction Table)

**Status:** Replace implicit JoinTable with explicit entity

**File:** `apps/artwork-service/src/domain/entities/artwork-tag.entity.ts`

```typescript
import { CreateDateColumn, Entity, Index, PrimaryColumn } from "typeorm";

/**
 * ArtworkTag
 * Junction table linking artworks to tags
 *
 * @service artwork-service
 * @ownership SOLE
 * @replaces Implicit join table created by @ManyToMany decorator
 */
@Entity({ name: 'artwork_tags' })
@Index(['artworkId', 'tagId'], { unique: true })
@Index(['tagId'])
export class ArtworkTag {
  /**
   * Artwork ID
   * @reference artwork-service Artwork.id (same service)
   */
  @PrimaryColumn({ name: 'artwork_id', type: 'uuid' })
  artworkId!: string;

  /**
   * Tag ID
   * @reference artwork-service Tag.id (same service)
   */
  @PrimaryColumn({ name: 'tag_id', type: 'uuid' })
  tagId!: string;

  /**
   * When this tag was added to this artwork
   */
  @CreateDateColumn({ name: 'created_at', type: 'timestamp with time zone' })
  createdAt!: Date;
}
```

**Why Explicit Entity is Better:**
- Full control over the table structure
- Can add metadata (e.g., createdAt, order, confidence score)
- No cascade surprises
- Can query the relationship directly

---

### Entity 2: ArtworkFolder ✅ (Minor Changes)

**Status:** Improve documentation

**File:** `apps/artwork-service/src/domain/entities/artwork-folder.entity.ts`

```typescript
import { AbstractEntity } from "@app/common";
import { Column, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { Artwork } from "./artworks.entity";

/**
 * ArtworkFolder
 * Hierarchical folder system for organizing seller's artwork inventory
 *
 * @service artwork-service
 * @ownership SOLE
 * @pattern Adjacency List (self-referencing parent-child)
 */
@Entity({ name: "artwork_folders" })
@Index(['sellerId'])
@Index(['parentId'])
@Index(['sellerId', 'name'])
@Index(['sellerId', 'parentId'])
export class ArtworkFolder extends AbstractEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  /**
   * Seller who owns this folder
   * @reference identity-service SellerProfile.profileId
   */
  @Column({ name: "seller_id", type: "uuid" })
  sellerId!: string;

  /**
   * Folder name
   */
  @Column({ type: "varchar", length: 255 })
  name!: string;

  /**
   * Parent folder ID (null for root folders)
   * @reference artwork-service ArtworkFolder.id (same table)
   */
  @Column({ name: "parent_id", type: "uuid", nullable: true })
  parentId?: string;

  /**
   * TypeORM relationship to parent folder (same service - OK)
   */
  @ManyToOne(() => ArtworkFolder, (folder) => folder.children, {
    nullable: true,
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "parent_id" })
  parent: ArtworkFolder | null;

  /**
   * TypeORM relationship to child folders (same service - OK)
   */
  @OneToMany(() => ArtworkFolder, (folder) => folder.parent)
  children?: ArtworkFolder[];

  /**
   * TypeORM relationship to artworks in this folder (same service - OK)
   */
  @OneToMany(() => Artwork, (artwork) => artwork.folder)
  artworks: Artwork[];

  /**
   * Cached count of artworks in this folder (not recursive)
   *
   * @consistency-model STRONG
   * @updated-by In same transaction when artwork folder changes
   */
  @Column({ name: "artwork_count", type: "int", default: 0 })
  artworkCount!: number;
}
```

**Key Changes:**
1. ✅ **ADDED** Composite index `[sellerId, parentId]` for querying seller's folder tree
2. ✅ **ADDED** `artworkCount` with strong consistency model
3. ✅ **IMPROVED** Documentation

---

### Entity 3: Tag 🔄 (Moderate Changes)

**Status:** Add creator tracking, improve validation

**File:** `apps/artwork-service/src/domain/entities/tags.entity.ts`

```typescript
import { AbstractEntity, TagStatus } from "@app/common";
import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

/**
 * Tag
 * Tagging system for artwork categorization
 *
 * @service artwork-service
 * @ownership SOLE
 * @pattern Three-tier: SYSTEM (predefined), APPROVED (user-created, admin-approved), CUSTOM (user-created, not approved)
 */
@Entity({ name: 'tags' })
@Index(['name'], { unique: true })
@Index(['status'])
@Index(['sellerId'])
@Index(['status', 'name'])
export class Tag extends AbstractEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  /**
   * Tag name/label (normalized to lowercase)
   */
  @Column({ name: 'name', type: 'varchar', length: 100, unique: true })
  name!: string;

  /**
   * Display name (preserves original casing)
   */
  @Column({ name: 'display_name', type: 'varchar', length: 100 })
  displayName!: string;

  /**
   * Tag status (SYSTEM, CUSTOM, APPROVED)
   */
  @Column({
    type: "enum",
    enum: TagStatus,
    default: TagStatus.CUSTOM,
  })
  status!: TagStatus;

  /**
   * Seller who created this tag (null for SYSTEM tags)
   * @reference identity-service SellerProfile.profileId
   */
  @Column({ name: "seller_id", type: "uuid", nullable: true })
  sellerId?: string;

  /**
   * Optional description of what this tag represents
   */
  @Column({ type: "text", nullable: true })
  description?: string | null;

  /**
   * Number of artworks using this tag
   *
   * @consistency-model EVENTUAL
   * @updated-by Incremented when ArtworkTag created
   * @reconciliation Daily reconciliation job
   */
  @Column({ name: "usage_count", type: "int", default: 0 })
  usageCount!: number;
}
```

**Key Changes:**
1. ✅ **ADDED** `displayName` to preserve original casing
2. ✅ **ADDED** `description` field
3. ✅ **ADDED** `usageCount` denormalized counter
4. ✅ **IMPROVED** Indexing for tag search

---

## New API Endpoints

### Artwork Likes API

```typescript
// apps/artwork-service/src/presentation/http/controllers/artwork-likes.controller.ts

/**
 * Like an artwork
 */
@Post('artworks/:artworkId/like')
@UseGuards(JwtAuthGuard)
async likeArtwork(
  @Param('artworkId') artworkId: string,
  @CurrentUser() user: UserPayload
) {
  return await this.artworkLikeService.create({
    artworkId,
    userId: user.id,
  });
}

/**
 * Unlike an artwork
 */
@Delete('artworks/:artworkId/like')
@UseGuards(JwtAuthGuard)
async unlikeArtwork(
  @Param('artworkId') artworkId: string,
  @CurrentUser() user: UserPayload
) {
  return await this.artworkLikeService.remove(artworkId, user.id);
}

/**
 * Get users who liked an artwork
 */
@Get('artworks/:artworkId/likes')
async getArtworkLikes(
  @Param('artworkId') artworkId: string,
  @Query('limit') limit: number = 20,
  @Query('offset') offset: number = 0
) {
  return await this.artworkLikeService.findByArtwork(artworkId, { limit, offset });
}

/**
 * Check if current user liked an artwork
 */
@Get('artworks/:artworkId/liked-by-me')
@UseGuards(JwtAuthGuard)
async isLikedByMe(
  @Param('artworkId') artworkId: string,
  @CurrentUser() user: UserPayload
) {
  const like = await this.artworkLikeService.findOne(artworkId, user.id);
  return { liked: !!like };
}
```

### Artwork Comments API

```typescript
// apps/artwork-service/src/presentation/http/controllers/artwork-comments.controller.ts

/**
 * Create a comment on an artwork
 */
@Post('artworks/:artworkId/comments')
@UseGuards(JwtAuthGuard)
async createComment(
  @Param('artworkId') artworkId: string,
  @CurrentUser() user: UserPayload,
  @Body() dto: CreateArtworkCommentDto
) {
  return await this.artworkCommentService.create({
    artworkId,
    userId: user.id,
    ...dto,
  });
}

/**
 * Get comments for an artwork
 */
@Get('artworks/:artworkId/comments')
async getArtworkComments(
  @Param('artworkId') artworkId: string,
  @Query('limit') limit: number = 20,
  @Query('offset') offset: number = 0,
  @Query('sort') sort: 'newest' | 'oldest' | 'popular' = 'newest'
) {
  return await this.artworkCommentService.findByArtwork(artworkId, {
    limit,
    offset,
    sort,
  });
}

/**
 * Update a comment
 */
@Put('comments/:commentId')
@UseGuards(JwtAuthGuard)
async updateComment(
  @Param('commentId') commentId: string,
  @CurrentUser() user: UserPayload,
  @Body() dto: UpdateArtworkCommentDto
) {
  return await this.artworkCommentService.update(commentId, user.id, dto);
}

/**
 * Delete a comment
 */
@Delete('comments/:commentId')
@UseGuards(JwtAuthGuard)
async deleteComment(
  @Param('commentId') commentId: string,
  @CurrentUser() user: UserPayload
) {
  return await this.artworkCommentService.softDelete(commentId, user.id);
}
```

---

## Data Migration Strategy

### Step 1: Migrate Artwork Likes from community-service

```sql
-- In artwork-service database

-- Create new table
CREATE TABLE artwork_likes (
  like_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  artwork_id UUID NOT NULL,
  seller_id UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, artwork_id)
);

CREATE INDEX idx_artwork_likes_artwork_created ON artwork_likes(artwork_id, created_at);
CREATE INDEX idx_artwork_likes_seller_created ON artwork_likes(sellerId, created_at);
CREATE INDEX idx_artwork_likes_user_created ON artwork_likes(user_id, created_at);

-- Copy data from community-service (using foreign data wrapper or dump/restore)
-- Assuming we have a foreign server 'community_db' set up:

INSERT INTO artwork_likes (like_id, user_id, artwork_id, seller_id, created_at, updated_at)
SELECT
  l.like_id,
  l.user_id,
  l.likeable_id AS artwork_id,
  a.seller_id,
  l.created_at,
  l.updated_at
FROM community_db.likes l
JOIN artworks a ON a.id = l.likeable_id
WHERE l.likeable_type = 'ARTWORK';

-- Update artwork like_count
UPDATE artworks a
SET like_count = (
  SELECT COUNT(*)
  FROM artwork_likes al
  WHERE al.artwork_id = a.id
);
```

### Step 2: Migrate Artwork Comments from community-service

```sql
-- Create new table
CREATE TABLE artwork_comments (
  comment_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  artwork_id UUID NOT NULL,
  seller_id UUID NOT NULL,
  parent_comment_id UUID NULL,
  content TEXT NOT NULL,
  media_url VARCHAR(1024),
  mentioned_user_ids JSONB,
  like_count INT DEFAULT 0,
  reply_count INT DEFAULT 0,
  is_edited BOOLEAN DEFAULT FALSE,
  edited_at TIMESTAMP,
  is_deleted BOOLEAN DEFAULT FALSE,
  deleted_at TIMESTAMP,
  is_flagged BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_artwork_comments_artwork_created ON artwork_comments(artwork_id, created_at);
CREATE INDEX idx_artwork_comments_parent ON artwork_comments(artwork_id, parent_comment_id);
CREATE INDEX idx_artwork_comments_user ON artwork_comments(user_id, created_at);
CREATE INDEX idx_artwork_comments_seller ON artwork_comments(seller_id);
CREATE INDEX idx_artwork_comments_deleted ON artwork_comments(is_deleted, created_at);

-- Copy data
INSERT INTO artwork_comments (
  comment_id, user_id, artwork_id, seller_id, parent_comment_id,
  content, media_url, mentioned_user_ids, like_count, reply_count,
  is_edited, edited_at, is_deleted, deleted_at, is_flagged,
  created_at, updated_at
)
SELECT
  c.comment_id,
  c.user_id,
  c.commentable_id AS artwork_id,
  a.seller_id,
  c.parent_comment_id,
  c.content,
  c.media_url,
  c.mentioned_user_ids,
  c.like_count,
  c.reply_count,
  c.is_edited,
  c.edited_at,
  c.is_deleted,
  c.deleted_at,
  c.is_flagged,
  c.created_at,
  c.updated_at
FROM community_db.comments c
JOIN artworks a ON a.id = c.commentable_id
WHERE c.commentable_type = 'ARTWORK';

-- Update artwork comment_count
UPDATE artworks a
SET comment_count = (
  SELECT COUNT(*)
  FROM artwork_comments ac
  WHERE ac.artwork_id = a.id AND ac.is_deleted = FALSE
);
```

### Step 3: Create Explicit ArtworkTag Junction Table

```sql
-- Check if implicit join table exists
SELECT table_name
FROM information_schema.tables
WHERE table_name = 'artwork_tags';

-- If it exists with different structure, rename it
ALTER TABLE artwork_tags RENAME TO artwork_tags_old;

-- Create new explicit junction table
CREATE TABLE artwork_tags (
  artwork_id UUID NOT NULL,
  tag_id UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  PRIMARY KEY (artwork_id, tag_id)
);

CREATE INDEX idx_artwork_tags_tag ON artwork_tags(tag_id);

-- Migrate data from old table (if it exists)
INSERT INTO artwork_tags (artwork_id, tag_id, created_at)
SELECT artwork_id, tag_id, NOW()
FROM artwork_tags_old;

-- Update tag usage_count
UPDATE tags t
SET usage_count = (
  SELECT COUNT(*)
  FROM artwork_tags at
  WHERE at.tag_id = t.id
);

-- Drop old table
DROP TABLE IF EXISTS artwork_tags_old;
```

### Step 4: Add Counters to Artwork Entity

```sql
-- Add new columns (if they don't exist)
ALTER TABLE artworks
ADD COLUMN IF NOT EXISTS like_count INT DEFAULT 0,
ADD COLUMN IF NOT EXISTS comment_count INT DEFAULT 0,
ADD COLUMN IF NOT EXISTS view_count INT DEFAULT 0,
ADD COLUMN IF NOT EXISTS moodboard_count INT DEFAULT 0;

-- Backfill like_count (already done in Step 1, but double-check)
UPDATE artworks a
SET like_count = (
  SELECT COUNT(*)
  FROM artwork_likes al
  WHERE al.artwork_id = a.id
);

-- Backfill comment_count (already done in Step 2, but double-check)
UPDATE artworks a
SET comment_count = (
  SELECT COUNT(*)
  FROM artwork_comments ac
  WHERE ac.artwork_id = a.id AND ac.is_deleted = FALSE
);

-- Add comments
COMMENT ON COLUMN artworks.like_count IS
'EVENTUAL consistency - Updated when ArtworkLike created/deleted';

COMMENT ON COLUMN artworks.comment_count IS
'EVENTUAL consistency - Updated when ArtworkComment created/soft-deleted';

COMMENT ON COLUMN artworks.view_count IS
'EVENTUAL consistency - Incremented on artwork page view';

COMMENT ON COLUMN artworks.moodboard_count IS
'EVENTUAL consistency - Updated by community-service via HTTP';
```

---

## Service Layer Implementation

### ArtworkLikeService

```typescript
// apps/artwork-service/src/application/services/artwork-like.service.ts

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { ArtworkLike } from '../../domain/entities/artwork-like.entity';
import { Artwork } from '../../domain/entities/artworks.entity';

@Injectable()
export class ArtworkLikeService {
  constructor(
    @InjectRepository(ArtworkLike)
    private readonly likeRepo: Repository<ArtworkLike>,
    @InjectRepository(Artwork)
    private readonly artworkRepo: Repository<Artwork>,
    private readonly dataSource: DataSource,
  ) {}

  /**
   * Like an artwork (idempotent)
   */
  async create(data: { artworkId: string; userId: string }): Promise<ArtworkLike> {
    // Get artwork to retrieve sellerId
    const artwork = await this.artworkRepo.findOne({
      where: { id: data.artworkId },
      select: ['id', 'sellerId'],
    });

    if (!artwork) {
      throw new Error('Artwork not found');
    }

    // Use transaction for atomicity
    return await this.dataSource.transaction(async (manager) => {
      // Check if already liked
      const existing = await manager.findOne(ArtworkLike, {
        where: { artworkId: data.artworkId, userId: data.userId },
      });

      if (existing) {
        return existing; // Idempotent
      }

      // Create like
      const like = manager.create(ArtworkLike, {
        ...data,
        sellerId: artwork.sellerId,
      });

      await manager.save(like);

      // Increment artwork like_count
      await manager.increment(
        Artwork,
        { id: data.artworkId },
        'likeCount',
        1
      );

      return like;
    });
  }

  /**
   * Unlike an artwork
   */
  async remove(artworkId: string, userId: string): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      const result = await manager.delete(ArtworkLike, {
        artworkId,
        userId,
      });

      if (result.affected > 0) {
        // Decrement artwork like_count
        await manager.decrement(
          Artwork,
          { id: artworkId },
          'likeCount',
          1
        );
      }
    });
  }

  /**
   * Find like by artwork and user
   */
  async findOne(artworkId: string, userId: string): Promise<ArtworkLike | null> {
    return await this.likeRepo.findOne({
      where: { artworkId, userId },
    });
  }

  /**
   * Get users who liked an artwork
   */
  async findByArtwork(
    artworkId: string,
    options: { limit: number; offset: number }
  ): Promise<ArtworkLike[]> {
    return await this.likeRepo.find({
      where: { artworkId },
      order: { createdAt: 'DESC' },
      take: options.limit,
      skip: options.offset,
    });
  }
}
```

---

## Testing Checklist

### Unit Tests
- [ ] ArtworkLikeService.create() creates like and increments counter
- [ ] ArtworkLikeService.create() is idempotent
- [ ] ArtworkLikeService.remove() decrements counter
- [ ] ArtworkCommentService handles nested replies correctly
- [ ] Tag normalization works (lowercase storage, case-preserving display)

### Integration Tests
- [ ] Like artwork → verify like created and artwork.likeCount incremented
- [ ] Unlike artwork → verify like deleted and artwork.likeCount decremented
- [ ] Comment on artwork → verify comment created and artwork.commentCount incremented
- [ ] Reply to comment → verify parent.replyCount incremented
- [ ] Soft delete comment → verify artwork.commentCount decremented

### Migration Tests
- [ ] Run migration on production DB copy
- [ ] Verify all artwork likes migrated correctly
- [ ] Verify all artwork comments migrated correctly
- [ ] Verify counters match actual counts
- [ ] Verify no data loss

### Performance Tests
- [ ] Get artwork with likes/comments < 200ms (95th percentile)
- [ ] Create like < 50ms (95th percentile)
- [ ] Get trending artworks (most liked this week) < 500ms

---

## Summary

### What Changed
1. 🆕 **MOVED** ArtworkLike from community-service to artwork-service
2. 🆕 **MOVED** ArtworkComment from community-service to artwork-service
3. 🆕 **CREATED** ArtworkCommentLike entity
4. 🆕 **CREATED** Explicit ArtworkTag junction table
5. ✅ **ADDED** Denormalized counters to Artwork entity
6. ✅ **IMPROVED** Tag entity with display name and usage count
7. ✅ **ADDED** Folder artwork count with strong consistency

### What Stayed the Same
- Artwork core fields (title, description, price, etc.)
- Folder hierarchy structure
- Tag approval workflow

### Benefits
- **Service Autonomy** - Artwork service owns all artwork-related features
- **Better Performance** - Can join artworks with likes/comments in SQL
- **Clear Ownership** - No ambiguity about where artwork interactions live
- **Efficient Queries** - Can query "most liked artworks" without HTTP calls

### Trade-offs
- More entities in artwork-service (but better organized)
- Migration complexity (but one-time cost)
- Community-service loses artwork-related polymorphism (but that's the goal)

---

**Status:** 📝 Ready for Implementation
**Estimated Effort:** 5-7 days
**Risk Level:** 🔴 High (requires data migration)
**Priority:** 🔴 High (foundational for other services)

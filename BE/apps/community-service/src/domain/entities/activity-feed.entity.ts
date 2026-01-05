import { AbstractEntity } from "@app/common";
import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

export enum ActivityType {
    POSTED_ARTWORK = 'POSTED_ARTWORK',
    CREATED_MOMENT = 'CREATED_MOMENT',
    CREATED_MOODBOARD = 'CREATED_MOODBOARD',
    LIKED_ARTWORK = 'LIKED_ARTWORK',
    COMMENTED_ARTWORK = 'COMMENTED_ARTWORK',
    FOLLOWED_USER = 'FOLLOWED_USER',
    PURCHASED_ARTWORK = 'PURCHASED_ARTWORK',
    CREATED_EVENT = 'CREATED_EVENT',
    RSVP_EVENT = 'RSVP_EVENT',
    SHARED_MOODBOARD = 'SHARED_MOODBOARD',
    LEFT_TESTIMONIAL = 'LEFT_TESTIMONIAL'
}

@Entity({ name: 'activity_feeds' })
@Index(['userId', 'createdAt'])
@Index(['activityType', 'createdAt'])
@Index(['createdAt'])
export class ActivityFeed extends AbstractEntity {
    @PrimaryGeneratedColumn('uuid', { name: 'activity_id' })
    id!: string;

    @Column({ name: 'user_id', type: 'string', comment: 'User who performed the activity' })
    userId!: string;

    @Column({
        name: 'activity_type',
        type: 'enum',
        enum: ActivityType
    })
    activityType!: ActivityType;

    @Column({ name: 'entity_type', type: 'varchar', length: 50, nullable: true })
    entityType?: string | null;

    @Column({ name: 'entity_id', type: 'string', nullable: true })
    entityId?: string | null;

    @Column({ name: 'target_user_id', type: 'string', nullable: true, comment: 'User affected by activity (e.g., followed user)' })
    targetUserId?: string | null;

    @Column({ type: 'text', nullable: true })
    description?: string | null;

    @Column({ type: 'jsonb', nullable: true, comment: 'Additional activity data' })
    metadata?: {
        artworkTitle?: string;
        artworkImage?: string;
        moodboardTitle?: string;
        eventTitle?: string;
        commentText?: string;
        [key: string]: any;
    } | null;

    @Column({ name: 'is_public', type: 'boolean', default: true })
    isPublic!: boolean;

    @Column({ name: 'view_count', type: 'int', default: 0 })
    viewCount!: number;

    @Column({ name: 'interaction_count', type: 'int', default: 0, comment: 'Likes, comments on this activity' })
    interactionCount!: number;
}

import { AbstractEntity } from "@app/common";
import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Entity({ name: 'artwork_comment_likes' })
@Index(['userId', 'commentId'], { unique: true })
@Index(['commentId', 'createdAt'])
export class ArtworkCommentLike extends AbstractEntity {
  @PrimaryGeneratedColumn('uuid', { name: 'like_id' })
  id!: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @Column({ name: 'comment_id', type: 'uuid' })
  commentId!: string;
}

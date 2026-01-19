import { AbstractEntity } from '@app/common';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

export enum AttachmentType {
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO',
  AUDIO = 'AUDIO',
  DOCUMENT = 'DOCUMENT',
  ARTWORK = 'ARTWORK',
  MOODBOARD = 'MOODBOARD',
}

@Entity('message_attachments')
@Index(['messageId'])
export class MessageAttachment extends AbstractEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  messageId: string;

  @Column()
  conversationId: string;

  @Column({
    type: 'enum',
    enum: AttachmentType,
  })
  type: AttachmentType;

  @Column()
  url: string;

  @Column({ nullable: true })
  thumbnailUrl: string;

  @Column({ nullable: true })
  fileName: string;

  @Column({ nullable: true })
  fileSize: number;

  @Column({ nullable: true })
  mimeType: string;

  @Column({ nullable: true })
  width: number;

  @Column({ nullable: true })
  height: number;

  @Column({ nullable: true })
  duration: number;

  @Column({ nullable: true })
  artworkId: string;

  @Column({ nullable: true })
  moodboardId: string;

  @Column({ type: 'jsonb', nullable: true })
  metadata: {
    artworkTitle?: string;
    artworkPrice?: string;
    artworkImage?: string;
    moodboardTitle?: string;
    moodboardCover?: string;
    [key: string]: any;
  };
}

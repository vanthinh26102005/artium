import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { Message } from './message.entity';
import { ConversationParticipant } from './conversation-participant.entity';
import { AbstractEntity } from '@app/common';

export enum ConversationType {
  DIRECT = 'DIRECT',
  GROUP = 'GROUP',
  EVENT_CHAT = 'EVENT_CHAT',
  INQUIRY = 'INQUIRY',
}

@Entity('conversations')
@Index(['type', 'updatedAt'])
export class Conversation extends AbstractEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ nullable: true })
  name: string;

  @Column({ default: false })
  isGroup: boolean;

  @Column({
    type: 'enum',
    enum: ConversationType,
    default: ConversationType.DIRECT,
  })
  type: ConversationType;

  @Column({ nullable: true })
  relatedEntityType: string;

  @Column({ nullable: true })
  relatedEntityId: string;

  @Column({ nullable: true })
  description: string;

  @Column({ nullable: true })
  imageUrl: string;

  @Column({ nullable: true })
  createdBy: string;

  @Column({ default: 0 })
  messageCount: number;

  @Column({ type: 'text', nullable: true })
  lastMessageContent: string;

  @Column({ nullable: true })
  lastMessageSenderId: string;

  @Column({ nullable: true })
  lastMessageAt: Date;

  @Column({ default: false })
  isArchived: boolean;

  @Column({ default: true })
  isActive: boolean;

  @OneToMany(() => Message, (message) => message.conversation)
  messages: Message[];

  @OneToMany(
    () => ConversationParticipant,
    (participant) => participant.conversation,
  )
  participants: ConversationParticipant[];
}

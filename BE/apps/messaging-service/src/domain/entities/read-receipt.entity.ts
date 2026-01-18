import { AbstractEntity } from '@app/common';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

@Entity('read_receipts')
@Index(['conversationId', 'userId'])
@Index(['messageId', 'userId'], { unique: true })
export class ReadReceipt extends AbstractEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  conversationId: string;

  @Column()
  messageId: string;

  @Column()
  userId: string;

  @Column()
  readAt: Date;

  @Column({ nullable: true })
  deliveredAt: Date;
}

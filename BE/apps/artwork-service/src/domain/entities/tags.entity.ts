import { AbstractEntity, TagStatus } from "@app/common";
import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Entity({ name: 'tags' })
@Index(['name'], { unique: true })
@Index(['status'])
@Index(['sellerId'])
export class Tag extends AbstractEntity {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ name: 'name', type: 'varchar' })
    name!: string;

    @Column({
        type: "enum",
        enum: TagStatus,
        default: TagStatus.CUSTOM,
    })
    status!: TagStatus;

    @Column({ name: "seller_id", type: "uuid", nullable: true })
    sellerId: string | null;
}
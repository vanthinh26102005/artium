import { AbstractEntity } from "@app/common";
import { Field, ObjectType } from "@nestjs/graphql";
import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { SellerProfile } from "./seller_profiles.entity";

@ObjectType()
@Entity({ name: 'seller_websites' })
@Index(['sellerId'])
export class SellerWebsite extends AbstractEntity {
    @Field()
    @PrimaryGeneratedColumn('uuid', { name: 'website_id' })
    websiteId!: string;

    @Field()
    @Column({ name: 'seller_id', type: 'string' })
    sellerId!: string;

    @Field()
    @Column({ name: 'website_type', type: 'varchar', length: 50, default: 'portfolio' })
    websiteType!: string;

    @Field()
    @Column({ type: 'varchar', length: 255 })
    title!: string;

    @Field()
    @Column({ type: 'varchar', length: 1024 })
    url!: string;

    @Field(() => String, { nullable: true })
    @Column({ type: 'text', nullable: true })
    description?: string | null;

    @Field(() => String, { nullable: true })
    @Column({ type: 'varchar', length: 50, nullable: true })
    icon?: string | null;

    @Field()
    @Column({ name: 'display_order', type: 'int', default: 0 })
    displayOrder!: number;

    @Field()
    @Column({ name: 'is_visible', type: 'boolean', default: true })
    isVisible!: boolean;

    @ManyToOne(() => SellerProfile, (profile) => profile.websites, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'seller_id' })
    sellerProfile?: SellerProfile;
}
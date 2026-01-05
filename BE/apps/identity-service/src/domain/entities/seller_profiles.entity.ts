import { AbstractEntity, ProfileType } from "@app/common";
import { Field, ObjectType, registerEnumType } from "@nestjs/graphql";
import { Column, Entity, Index, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { BusinessAddress } from "../dtos/bussiness-addess.object";
import { SellerWebsite } from "./seller_websites.entity";

// Register enum for GraphQL
registerEnumType(ProfileType, {
  name: 'ProfileType',
  description: 'The type of seller profile'
});

/**
 * SellerProfile
 * Extended profile for users who sell artworks on the platform
 * Created when user upgrades to SELLER role
 *
 * @service identity-service
 * @ownership SOLE - This is the source of truth for seller profile data
 * @relationship One User can have zero or one SellerProfile
 */
@ObjectType()
@Entity({ name: 'seller_profiles' })
@Index(['slug'], { unique: true })
@Index(['userId'], { unique: true })
@Index(['displayName'])
@Index(['isActive', 'profileType', 'isVerified'])
@Index(['isFeatured', 'isActive'])
export class SellerProfile extends AbstractEntity {
  @Field()
  @PrimaryGeneratedColumn('uuid', { name: 'profile_id' })
  profileId!: string;

  @Field()
  @Column({ name: 'user_id', type: 'uuid', unique: true })
  userId!: string;

  @Field(() => ProfileType)
  @Column({ name: 'profile_type', type: 'enum', enum: ProfileType, default: ProfileType.INDIVIDUAL })
  profileType!: ProfileType;

  @Field()
  @Column({ name: 'display_name', type: 'varchar', length: 255 })
  displayName!: string;

  @Field()
  @Column({ type: 'varchar', length: 255, unique: true })
  slug!: string;

  @Field(() => String, { nullable: true })
  @Column({ type: 'text', nullable: true })
  bio?: string | null;

  @Field(() => String, { nullable: true })
  @Column({ name: 'profile_image_url', type: 'varchar', length: 1024, nullable: true })
  profileImageUrl?: string | null;

  @Field(() => String, { nullable: true })
  @Column({ name: 'cover_image_url', type: 'varchar', length: 1024, nullable: true })
  coverImageUrl?: string | null;

  @Field(() => String, { nullable: true })
  @Column({ name: 'website_url', type: 'varchar', length: 1024, nullable: true })
  websiteUrl?: string | null;

  @Field(() => String, { nullable: true })
  @Column({ type: 'varchar', length: 255, nullable: true })
  location?: string | null;

  @Field(() => String, { nullable: true })
  @Column({ name: 'stripe_account_id', type: 'varchar', length: 255, nullable: true })
  stripeAccountId?: string | null;

  @Field(() => String, { nullable: true })
  @Column({ name: 'paypal_merchant_id', type: 'varchar', length: 255, nullable: true })
  paypalMerchantId?: string | null;

  @Field(() => String, { nullable: true })
  @Column({ name: 'instagram_url', type: 'varchar', length: 1024, nullable: true })
  instagramUrl?: string | null;

  @Field(() => String, { nullable: true })
  @Column({ name: 'facebook_url', type: 'varchar', length: 1024, nullable: true })
  facebookUrl?: string | null;

  @Field(() => String, { nullable: true })
  @Column({ name: 'twitter_url', type: 'varchar', length: 1024, nullable: true })
  twitterUrl?: string | null;

  @Field(() => String, { nullable: true })
  @Column({ name: 'linkedin_url', type: 'varchar', length: 1024, nullable: true })
  linkedinUrl?: string | null;

  @Field(() => String, { nullable: true })
  @Column({ name: 'business_registration', type: 'varchar', length: 255, nullable: true })
  businessRegistration?: string | null;

  @Field(() => String, { nullable: true })
  @Column({ name: 'tax_id', type: 'varchar', length: 255, nullable: true })
  taxId?: string | null;

  @Field(() => BusinessAddress, { nullable: true })
  @Column({ name: 'business_address', type: 'jsonb', nullable: true })
  businessAddress?: BusinessAddress | null;

  @Field(() => String, { nullable: true })
  @Column({ name: 'business_phone', type: 'varchar', length: 50, nullable: true })
  businessPhone?: string | null;

  @Field()
  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  @Field()
  @Column({ name: 'is_verified', type: 'boolean', default: false })
  isVerified!: boolean;

  @Field(() => Date, { nullable: true })
  @Column({ name: 'verified_at', type: 'timestamp', nullable: true })
  verifiedAt?: Date | null;

  @Field()
  @Column({ name: 'stripe_onboarding_complete', type: 'boolean', default: false })
  stripeOnboardingComplete!: boolean;

  @Field()
  @Column({ name: 'paypal_onboarding_complete', type: 'boolean', default: false })
  paypalOnboardingComplete!: boolean;

  @Field()
  @Column({ name: 'sold_artwork_count', type: 'int', default: 0 })
  soldArtworkCount!: number;

  @Field()
  @Column({ name: 'total_sales', type: 'decimal', precision: 12, scale: 2, default: 0 })
  totalSales!: string;

  @Field(() => String, { nullable: true })
  @Column({ name: 'average_rating', type: 'decimal', precision: 3, scale: 2, nullable: true })
  averageRating?: string | null;

  @Field()
  @Column({ name: 'is_featured', type: 'boolean', default: false })
  isFeatured!: boolean;

  @Field(() => String, { nullable: true })
  @Column({ name: 'meta_description', type: 'varchar', length: 500, nullable: true })
  metaDescription?: string | null;

  @Field(() => [String], { nullable: true })
  @Column({ name: 'tags', type: 'jsonb', nullable: true })
  tags?: string[] | null;

  @OneToMany(() => SellerWebsite, (website) => website.sellerProfile, { cascade: true })
  websites?: SellerWebsite[];
}
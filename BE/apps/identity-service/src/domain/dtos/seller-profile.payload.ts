import { ProfileType } from '@app/common';
import { Field, ObjectType, registerEnumType } from '@nestjs/graphql';
import { IsOptional } from 'class-validator';
import { BusinessAddress } from './bussiness-addess.object';

// Register enum for GraphQL if not already registered
registerEnumType(ProfileType, {
  name: 'ProfileType',
  description: 'The type of seller profile',
});

/**
 * GraphQL ObjectType for SellerProfile responses
 * Excludes sensitive internal fields
 */
@ObjectType()
export class SellerProfilePayload {
  @Field()
  profileId: string;

  @Field()
  userId: string;

  @Field(() => ProfileType)
  profileType: ProfileType;

  @Field()
  displayName: string;

  @Field()
  slug: string;

  @Field(() => String, { nullable: true })
  bio?: string | null;

  @Field(() => String, { nullable: true })
  profileImageUrl?: string | null;

  @Field(() => String, { nullable: true })
  coverImageUrl?: string | null;

  @Field(() => String, { nullable: true })
  websiteUrl?: string | null;

  @Field(() => String, { nullable: true })
  location?: string | null;

  // Payment status (hide sensitive IDs)
  @Field()
  stripeOnboardingComplete: boolean;

  @Field()
  paypalOnboardingComplete: boolean;

  // Social media links
  @Field(() => String, { nullable: true })
  instagramUrl?: string | null;

  @Field(() => String, { nullable: true })
  facebookUrl?: string | null;

  @Field(() => String, { nullable: true })
  twitterUrl?: string | null;

  @Field(() => String, { nullable: true })
  linkedinUrl?: string | null;

  // Business information (public fields only)
  @Field(() => String, { nullable: true })
  businessPhone?: string | null;

  @Field(() => BusinessAddress, { nullable: true })
  @IsOptional()
  businessAddress?: BusinessAddress | null;

  // Profile status
  @Field()
  isActive: boolean;

  @Field()
  isVerified: boolean;

  @Field(() => Date, { nullable: true })
  verifiedAt?: Date | null;

  // Statistics
  @Field()
  soldArtworkCount: number;

  @Field()
  totalSales: string;

  @Field(() => String, { nullable: true })
  averageRating?: string | null;

  // SEO
  @Field()
  isFeatured: boolean;

  @Field(() => String, { nullable: true })
  metaDescription?: string | null;

  @Field(() => [String], { nullable: true })
  tags?: string[] | null;

  // Timestamps
  @Field(() => Date)
  createdAt: Date;

  @Field(() => Date)
  updatedAt: Date;
}

/**
 * GraphQL ObjectType for SellerWebsite
 */
@ObjectType()
export class SellerWebsitePayload {
  @Field()
  websiteId: string;

  @Field()
  sellerId: string;

  @Field()
  websiteType: string;

  @Field()
  title: string;

  @Field()
  url: string;

  @Field(() => String, { nullable: true })
  description?: string | null;

  @Field(() => String, { nullable: true })
  icon?: string | null;

  @Field()
  displayOrder: number;

  @Field()
  isVisible: boolean;

  @Field(() => Date)
  createdAt: Date;

  @Field(() => Date)
  updatedAt: Date;
}

/**
 * GraphQL ObjectType for SellerProfile with relationships
 * Includes nested websites array
 */
@ObjectType()
export class SellerProfileWithRelationsPayload extends SellerProfilePayload {
  @Field(() => [SellerWebsitePayload], { nullable: true })
  websites?: SellerWebsitePayload[];
}

/**
 * GraphQL ObjectType for paginated seller profile list
 */
@ObjectType()
export class PaginatedSellerProfilesPayload {
  @Field(() => [SellerProfilePayload])
  items: SellerProfilePayload[];

  @Field()
  total: number;

  @Field()
  skip: number;

  @Field()
  take: number;

  @Field()
  hasMore: boolean;
}

/**
 * GraphQL ObjectType for seller profile creation response
 */
@ObjectType()
export class CreateSellerProfileResponse {
  @Field()
  success: boolean;

  @Field()
  message: string;

  @Field(() => SellerProfilePayload)
  sellerProfile: SellerProfilePayload;
}

/**
 * GraphQL ObjectType for seller profile update response
 */
@ObjectType()
export class UpdateSellerProfileResponse {
  @Field()
  success: boolean;

  @Field()
  message: string;

  @Field(() => SellerProfilePayload)
  sellerProfile: SellerProfilePayload;
}

/**
 * GraphQL ObjectType for seller profile deletion response
 */
@ObjectType()
export class DeleteSellerProfileResponse {
  @Field()
  success: boolean;

  @Field()
  message: string;
}

/**
 * GraphQL ObjectType for simple success responses
 */
@ObjectType()
export class SellerProfileOperationResponse {
  @Field()
  success: boolean;

  @Field()
  message: string;
}

import { ProfileType } from "@app/common";
import { Field, InputType } from '@nestjs/graphql';
import { IsBoolean, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, IsUrl, MaxLength, Min } from 'class-validator';
import { SellerProfile } from "../entities/seller_profiles.entity";
import { BusinessAddress } from "./bussiness-addess.object";
import { BusinessAddressInput } from "./input";

export type CreateSellerProfileInput = Omit<
  SellerProfile,
  | "profileId"
  | "createdAt"
  | "updatedAt"
  | "artworkCount"
  | "soldArtworkCount"
  | "totalSales"
  | "followerCount"
  | "averageRating"
  | "reviewCount"
  | "user"
  | "websites"
>;

export type UpdateSellerProfileInput = Partial<
  Omit<
    SellerProfile,
    | "profileId"
    | "userId"
    | "createdAt"
    | "updatedAt"
    | "artworkCount"
    | "soldArtworkCount"
    | "totalSales"
    | "followerCount"
    | "averageRating"
    | "reviewCount"
    | "user"
    | "websites"
  >
>;

@InputType()
export class CreateSellerProfileInputType {
  @Field(() => ProfileType)
  @IsEnum(ProfileType)
  @IsNotEmpty()
  profileType: ProfileType;

  @Field()
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  displayName: string;

  @Field()
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  slug: string;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  bio?: string;

  @Field({ nullable: true })
  @IsUrl()
  @IsOptional()
  profileImageUrl?: string;

  @Field({ nullable: true })
  @IsUrl()
  @IsOptional()
  coverImageUrl?: string;

  @Field({ nullable: true })
  @IsUrl()
  @IsOptional()
  websiteUrl?: string;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  location?: string;

  @Field({ nullable: true })
  @IsUrl()
  @IsOptional()
  instagramUrl?: string;

  @Field({ nullable: true })
  @IsUrl()
  @IsOptional()
  facebookUrl?: string;

  @Field({ nullable: true })
  @IsUrl()
  @IsOptional()
  twitterUrl?: string;

  @Field({ nullable: true })
  @IsUrl()
  @IsOptional()
  linkedinUrl?: string;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  businessRegistration?: string;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  taxId?: string;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  businessPhone?: string;

  @Field(() => BusinessAddressInput, { nullable: true })
  @IsOptional()
  businessAddress?: BusinessAddressInput | null;

  // SEO fields
  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  @MaxLength(500)
  metaDescription?: string;

  @Field(() => [String], { nullable: true })
  @IsOptional()
  tags?: string[];
}

@InputType()
export class UpdateSellerProfileInputType {
  @Field(() => ProfileType, { nullable: true })
  @IsEnum(ProfileType)
  @IsOptional()
  profileType?: ProfileType;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  displayName?: string;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  slug?: string;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  bio?: string;

  @Field({ nullable: true })
  @IsUrl()
  @IsOptional()
  profileImageUrl?: string;

  @Field({ nullable: true })
  @IsUrl()
  @IsOptional()
  coverImageUrl?: string;

  @Field({ nullable: true })
  @IsUrl()
  @IsOptional()
  websiteUrl?: string;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  location?: string;

  @Field({ nullable: true })
  @IsUrl()
  @IsOptional()
  instagramUrl?: string;

  @Field({ nullable: true })
  @IsUrl()
  @IsOptional()
  facebookUrl?: string;

  @Field({ nullable: true })
  @IsUrl()
  @IsOptional()
  twitterUrl?: string;

  @Field({ nullable: true })
  @IsUrl()
  @IsOptional()
  linkedinUrl?: string;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  businessRegistration?: string;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  taxId?: string;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  businessPhone?: string;

  @Field(() => BusinessAddressInput, { nullable: true })
  @IsOptional()
  businessAddress?: BusinessAddressInput | null;

  @Field({ nullable: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  @MaxLength(500)
  metaDescription?: string;

  @Field(() => [String], { nullable: true })
  @IsOptional()
  tags?: string[];
}

@InputType()
export class UpdatePaymentOnboardingInput {
  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  stripeAccountId?: string;

  @Field({ nullable: true })
  @IsBoolean()
  @IsOptional()
  stripeOnboardingComplete?: boolean;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  paypalMerchantId?: string;

  @Field({ nullable: true })
  @IsBoolean()
  @IsOptional()
  paypalOnboardingComplete?: boolean;
}

@InputType()
export class UpdateVerificationStatusInput {
  @Field()
  @IsBoolean()
  @IsNotEmpty()
  isVerified: boolean;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  @MaxLength(500)
  verificationNotes?: string;
}

@InputType()
export class UpdateProfileVisibilityInput {
  @Field()
  @IsBoolean()
  @IsNotEmpty()
  isActive: boolean;

  @Field({ nullable: true })
  @IsBoolean()
  @IsOptional()
  isFeatured?: boolean;
}

@InputType()
export class ListSellerProfilesInput {
  @Field(() => ProfileType, { nullable: true })
  @IsEnum(ProfileType)
  @IsOptional()
  profileType?: ProfileType;

  @Field({ nullable: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @Field({ nullable: true })
  @IsBoolean()
  @IsOptional()
  isVerified?: boolean;

  @Field({ nullable: true })
  @IsBoolean()
  @IsOptional()
  isFeatured?: boolean;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  location?: string;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  searchQuery?: string;

  @Field({ nullable: true, defaultValue: 0 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  skip?: number;

  @Field({ nullable: true, defaultValue: 20 })
  @IsNumber()
  @Min(1)
  @IsOptional()
  take?: number;

  @Field({ nullable: true, defaultValue: 'createdAt' })
  @IsString()
  @IsOptional()
  sortBy?: string;

  @Field({ nullable: true, defaultValue: 'DESC' })
  @IsString()
  @IsOptional()
  sortOrder?: 'ASC' | 'DESC';
}

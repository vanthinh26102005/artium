import { ProfileType } from "@app/common";
import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, IsUrl, MaxLength, Min } from 'class-validator';
import { SellerProfile } from "../entities/seller_profiles.entity";
import { BusinessAddressInput } from "./input";

export type CreateSellerProfileInput = Omit<
  SellerProfile,
  | "id"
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
    | "id"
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

export class CreateSellerProfileInputType {
  @ApiProperty({ enum: ProfileType })
  @IsEnum(ProfileType)
  @IsNotEmpty()
  profileType: ProfileType;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  displayName: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  slug: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  bio?: string;

  @ApiProperty({ required: false })
  @IsUrl()
  @IsOptional()
  profileImageUrl?: string;

  @ApiProperty({ type: () => BusinessAddressInput, required: false })
  @IsOptional()
  businessAddress?: BusinessAddressInput | null;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  @MaxLength(500)
  metaDescription?: string;

  @ApiProperty({ required: false, type: [String] })
  @IsOptional()
  tags?: string[];
}

export class UpdateSellerProfileInputType {
  @ApiProperty({ enum: ProfileType, required: false })
  @IsEnum(ProfileType)
  @IsOptional()
  profileType?: ProfileType;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  displayName?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  slug?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  bio?: string;

  @ApiProperty({ required: false })
  @IsUrl()
  @IsOptional()
  profileImageUrl?: string;

  @ApiProperty({ required: false })
  @IsUrl()
  @IsOptional()
  coverImageUrl?: string;

  @ApiProperty({ required: false })
  @IsUrl()
  @IsOptional()
  websiteUrl?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  location?: string;

  @ApiProperty({ required: false })
  @IsUrl()
  @IsOptional()
  instagramUrl?: string;

  @ApiProperty({ required: false })
  @IsUrl()
  @IsOptional()
  facebookUrl?: string;

  @ApiProperty({ required: false })
  @IsUrl()
  @IsOptional()
  twitterUrl?: string;

  @ApiProperty({ required: false })
  @IsUrl()
  @IsOptional()
  linkedinUrl?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  businessRegistration?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  taxId?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  businessPhone?: string;

  @ApiProperty({ type: () => BusinessAddressInput, required: false })
  @IsOptional()
  businessAddress?: BusinessAddressInput | null;

  @ApiProperty({ required: false })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  @MaxLength(500)
  metaDescription?: string;

  @ApiProperty({ type: [String], required: false })
  @IsOptional()
  tags?: string[];
}

export class UpdatePaymentOnboardingInput {
  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  stripeAccountId?: string;

  @ApiProperty({ required: false })
  @IsBoolean()
  @IsOptional()
  stripeOnboardingComplete?: boolean;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  paypalMerchantId?: string;

  @ApiProperty({ required: false })
  @IsBoolean()
  @IsOptional()
  paypalOnboardingComplete?: boolean;
}

export class UpdateVerificationStatusInput {
  @ApiProperty()
  @IsBoolean()
  @IsNotEmpty()
  isVerified: boolean;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  @MaxLength(500)
  verificationNotes?: string;
}

export class UpdateProfileVisibilityInput {
  @ApiProperty()
  @IsBoolean()
  @IsNotEmpty()
  isActive: boolean;

  @ApiProperty({ required: false })
  @IsBoolean()
  @IsOptional()
  isFeatured?: boolean;
}

export class ListSellerProfilesInput {
  @ApiProperty({ enum: ProfileType, required: false })
  @IsEnum(ProfileType)
  @IsOptional()
  profileType?: ProfileType;

  @ApiProperty({ required: false })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiProperty({ required: false })
  @IsBoolean()
  @IsOptional()
  isVerified?: boolean;

  @ApiProperty({ required: false })
  @IsBoolean()
  @IsOptional()
  isFeatured?: boolean;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  location?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  searchQuery?: string;

  @ApiProperty({ required: false, default: 0 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  skip?: number;

  @ApiProperty({ required: false, default: 20 })
  @IsNumber()
  @Min(1)
  @IsOptional()
  take?: number;

  @ApiProperty({ required: false, default: 'createdAt' })
  @IsString()
  @IsOptional()
  sortBy?: string;

  @ApiProperty({ required: false, default: 'DESC' })
  @IsString()
  @IsOptional()
  sortOrder?: 'ASC' | 'DESC';
}

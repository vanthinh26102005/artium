import { ApiProperty } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';
import { ProfileType } from '@app/common';
import { BusinessAddress } from './bussiness-addess.object';

export class SellerProfilePayload {
  @ApiProperty()
  profileId: string;

  @ApiProperty()
  userId: string;

  @ApiProperty({ enum: ProfileType })
  profileType: ProfileType;

  @ApiProperty()
  displayName: string;

  @ApiProperty()
  slug: string;

  @ApiProperty({ required: false })
  @IsOptional()
  bio?: string | null;

  @ApiProperty({ required: false })
  @IsOptional()
  profileImageUrl?: string | null;

  @ApiProperty({ required: false })
  @IsOptional()
  coverImageUrl?: string | null;

  @ApiProperty({ required: false })
  @IsOptional()
  websiteUrl?: string | null;

  @ApiProperty({ required: false })
  @IsOptional()
  location?: string | null;

  @ApiProperty()
  stripeOnboardingComplete: boolean;

  @ApiProperty()
  paypalOnboardingComplete: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  instagramUrl?: string | null;

  @ApiProperty({ required: false })
  @IsOptional()
  facebookUrl?: string | null;

  @ApiProperty({ required: false })
  @IsOptional()
  twitterUrl?: string | null;

  @ApiProperty({ required: false })
  @IsOptional()
  linkedinUrl?: string | null;

  @ApiProperty({ required: false })
  @IsOptional()
  businessPhone?: string | null;

  @ApiProperty({ type: () => BusinessAddress, required: false })
  @IsOptional()
  businessAddress?: BusinessAddress | null;

  @ApiProperty()
  isActive: boolean;

  @ApiProperty()
  isVerified: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  verifiedAt?: Date | null;

  @ApiProperty()
  soldArtworkCount: number;

  @ApiProperty()
  totalSales: string;

  @ApiProperty({ required: false })
  @IsOptional()
  averageRating?: string | null;

  @ApiProperty()
  isFeatured: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  metaDescription?: string | null;

  @ApiProperty({ type: [String], required: false })
  @IsOptional()
  tags?: string[] | null;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

export class SellerWebsitePayload {
  @ApiProperty()
  websiteId: string;

  @ApiProperty()
  sellerId: string;

  @ApiProperty()
  websiteType: string;

  @ApiProperty()
  title: string;

  @ApiProperty()
  url: string;

  @ApiProperty({ required: false })
  @IsOptional()
  description?: string | null;

  @ApiProperty({ required: false })
  @IsOptional()
  icon?: string | null;

  @ApiProperty()
  displayOrder: number;

  @ApiProperty()
  isVisible: boolean;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

export class SellerProfileWithRelationsPayload extends SellerProfilePayload {
  @ApiProperty({ type: [SellerWebsitePayload], required: false })
  @IsOptional()
  websites?: SellerWebsitePayload[];
}

export class PaginatedSellerProfilesPayload {
  @ApiProperty({ type: [SellerProfilePayload] })
  items: SellerProfilePayload[];

  @ApiProperty()
  total: number;

  @ApiProperty()
  skip: number;

  @ApiProperty()
  take: number;

  @ApiProperty()
  hasMore: boolean;
}

export class CreateSellerProfileResponse {
  @ApiProperty()
  success: boolean;

  @ApiProperty()
  message: string;

  @ApiProperty({ type: () => SellerProfilePayload })
  sellerProfile: SellerProfilePayload;
}

export class UpdateSellerProfileResponse {
  @ApiProperty()
  success: boolean;

  @ApiProperty()
  message: string;

  @ApiProperty({ type: () => SellerProfilePayload })
  sellerProfile: SellerProfilePayload;
}

export class DeleteSellerProfileResponse {
  @ApiProperty()
  success: boolean;

  @ApiProperty()
  message: string;
}

export class SellerProfileOperationResponse {
  @ApiProperty()
  success: boolean;

  @ApiProperty()
  message: string;
}

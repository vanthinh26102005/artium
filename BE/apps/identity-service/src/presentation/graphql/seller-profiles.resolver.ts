import { BadRequestException, ForbiddenException, NotFoundException, UseGuards } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { Args, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CurrentUser, JwtAuthGuard } from '@app/auth';

import {
  CreateSellerProfileCommand,
  UpdateSellerProfileCommand,
  DeleteSellerProfileCommand,
  UpdateVerificationStatusCommand,
  UpdateProfileVisibilityCommand,
  UpdatePaymentOnboardingCommand,
  GetSellerProfileByIdQuery,
  GetSellerProfileByUserIdQuery,
  GetSellerProfileBySlugQuery,
  ListSellerProfilesQuery,
  GetFeaturedSellerProfilesQuery
} from '../../application';
import {
  CreateSellerProfileInputType,
  UpdateSellerProfileInputType,
  UpdateVerificationStatusInput,
  UpdateProfileVisibilityInput,
  UpdatePaymentOnboardingInput,
  ListSellerProfilesInput,
  SellerProfilePayload,
  PaginatedSellerProfilesPayload,
  CreateSellerProfileResponse,
  UpdateSellerProfileResponse,
  DeleteSellerProfileResponse,
  UserPayload
} from '../../domain';
import { UserRole } from '@app/common';

/**
 * GraphQL Resolver for Seller Profile operations
 * Handles queries and mutations for seller profile management
 */
@Resolver(() => SellerProfilePayload)
export class SellerProfilesResolver {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  // ==================== QUERIES ====================

  /**
   * Get seller profile by ID
   * @param profileId The unique identifier of the seller profile
   * @returns The seller profile, or null if not found
   */
  @Query(() => SellerProfilePayload, { 
    name: 'getSellerProfileById',
    nullable: true,
    description: 'Retrieves a seller profile by its unique profile ID'
  })
  async getSellerProfileById(
    @Args('profileId', { type: () => String }) profileId: string,
  ): Promise<SellerProfilePayload | null> {
    try {
      if (!profileId || profileId.trim() === '') {
        throw new BadRequestException('Profile ID is required');
      }

      const profile = await this.queryBus.execute(new GetSellerProfileByIdQuery(profileId));
      
      if (!profile) {
        return null;
      }
      
      return profile;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new NotFoundException(`Failed to retrieve seller profile: ${error.message}`);
    }
  }

  /**
   * Get seller profile by user ID
   * @param userId The user ID associated with the seller profile
   * @returns The seller profile, or null if not found
   */
  @Query(() => SellerProfilePayload, { 
    name: 'getSellerProfileByUserId',
    nullable: true,
    description: 'Retrieves a seller profile by its associated user ID'
  })
  async getSellerProfileByUserId(
    @Args('userId', { type: () => String }) userId: string,
  ): Promise<SellerProfilePayload | null> {
    try {
      if (!userId || userId.trim() === '') {
        throw new BadRequestException('User ID is required');
      }

      const profile = await this.queryBus.execute(new GetSellerProfileByUserIdQuery(userId));
      
      if (!profile) {
        return null;
      }
      
      return profile;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new NotFoundException(`Failed to retrieve seller profile: ${error.message}`);
    }
  }

  /**
   * Get seller profile by slug
   * @param slug The unique slug of the seller profile
   * @returns The seller profile, or null if not found
   */
  @Query(() => SellerProfilePayload, { 
    name: 'getSellerProfileBySlug',
    nullable: true,
    description: 'Retrieves a seller profile by its unique slug for public profile pages'
  })
  async getSellerProfileBySlug(
    @Args('slug', { type: () => String }) slug: string,
  ): Promise<SellerProfilePayload | null> {
    try {
      if (!slug || slug.trim() === '') {
        throw new BadRequestException('Slug is required');
      }

      const profile = await this.queryBus.execute(new GetSellerProfileBySlugQuery(slug));
      
      if (!profile) {
        return null;
      }
      
      return profile;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new NotFoundException(`Failed to retrieve seller profile: ${error.message}`);
    }
  }

  /**
   * List seller profiles with filters and pagination
   * @param input Filter and pagination parameters
   * @returns Paginated list of seller profiles
   */
  @Query(() => PaginatedSellerProfilesPayload, { 
    name: 'listSellerProfiles',
    description: 'Retrieves a paginated list of seller profiles with optional filters'
  })
  async listSellerProfiles(
    @Args('input', { type: () => ListSellerProfilesInput, nullable: true }) input?: ListSellerProfilesInput,
  ): Promise<PaginatedSellerProfilesPayload> {
    try {
      const filters = {
        profileType: input?.profileType,
        isActive: input?.isActive,
        isVerified: input?.isVerified,
        isFeatured: input?.isFeatured,
        location: input?.location,
        searchQuery: input?.searchQuery,
      };

      const skip = input?.skip ?? 0;
      const take = input?.take ?? 20;
      const sortBy = input?.sortBy ?? 'createdAt';
      const sortOrder = input?.sortOrder ?? 'DESC';

      // Validate pagination parameters
      if (skip < 0) {
        throw new BadRequestException('Skip must be a non-negative number');
      }

      if (take < 1 || take > 100) {
        throw new BadRequestException('Take must be between 1 and 100');
      }

      const result = await this.queryBus.execute(
        new ListSellerProfilesQuery(filters, skip, take, sortBy, sortOrder)
      );
      
      return result;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Failed to list seller profiles: ${error.message}`);
    }
  }

  /**
   * Get featured seller profiles
   * @param limit Maximum number of profiles to return (default: 10, max: 50)
   * @returns List of featured seller profiles
   */
  @Query(() => [SellerProfilePayload], { 
    name: 'getFeaturedSellerProfiles',
    description: 'Retrieves a list of featured seller profiles for homepage'
  })
  async getFeaturedSellerProfiles(
    @Args('limit', { type: () => Int, nullable: true, defaultValue: 10 }) limit?: number,
  ): Promise<SellerProfilePayload[]> {
    try {
      const limitValue = limit ?? 10;

      if (limitValue < 1 || limitValue > 50) {
        throw new BadRequestException('Limit must be between 1 and 50');
      }

      const profiles = await this.queryBus.execute(new GetFeaturedSellerProfilesQuery(limitValue));
      
      return profiles;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Failed to retrieve featured seller profiles: ${error.message}`);
    }
  }

  /**
   * Get current user's seller profile
   * Requires authentication
   * @param user The authenticated user
   * @returns The user's seller profile, or null if not found
   */
  @Query(() => SellerProfilePayload, { 
    name: 'mySellerProfile',
    nullable: true,
    description: 'Retrieves the seller profile of the currently authenticated user'
  })
  @UseGuards(JwtAuthGuard)
  async mySellerProfile(
    @CurrentUser() user: UserPayload,
  ): Promise<SellerProfilePayload | null> {
    try {
      const profile = await this.queryBus.execute(new GetSellerProfileByUserIdQuery(user.id));
      
      if (!profile) {
        return null;
      }
      
      return profile;
    } catch (error) {
      throw new NotFoundException(`Failed to retrieve your seller profile: ${error.message}`);
    }
  }

  // ==================== MUTATIONS ====================

  /**
   * Create a new seller profile
   * Requires authentication
   * @param user The authenticated user
   * @param input Seller profile creation data
   * @returns The created seller profile with success message
   */
  @Mutation(() => CreateSellerProfileResponse, {
    description: 'Creates a new seller profile for the authenticated user'
  })
  @UseGuards(JwtAuthGuard)
  async createSellerProfile(
    @CurrentUser() user: UserPayload,
    @Args('input', { type: () => CreateSellerProfileInputType }) input: CreateSellerProfileInputType,
  ): Promise<CreateSellerProfileResponse> {
    try {
      // Input validation
      if (!input) {
        throw new BadRequestException('Seller profile input is required');
      }

      if (!input.displayName || input.displayName.trim() === '') {
        throw new BadRequestException('Display name is required');
      }

      if (!input.slug || input.slug.trim() === '') {
        throw new BadRequestException('Slug is required');
      }

      // Slug format validation
      if (!/^[a-z0-9-]+$/.test(input.slug)) {
        throw new BadRequestException('Slug must contain only lowercase letters, numbers, and hyphens');
      }

      const defaultInput = {
        ...input,
        userId: user.id,
        stripeAccountId: null,
        paypalMerchantId: null,
        stripeOnboardingComplete: false,
        paypalOnboardingComplete: false,
        isActive: true,
        isVerified: false,
        verifiedAt: null,
        isFeatured: false,
      }

      const result = await this.commandBus.execute(
        new CreateSellerProfileCommand(defaultInput)
      );
      
      return {
        success: true,
        message: 'Seller profile created successfully',
        sellerProfile: result.sellerProfile,
      };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Failed to create seller profile: ${error.message}`);
    }
  }

  /**
   * Update seller profile
   * Requires authentication and ownership of the profile
   * @param user The authenticated user
   * @param profileId The unique identifier of the seller profile
   * @param input Seller profile update data
   * @returns The updated seller profile with success message
   */
  @Mutation(() => UpdateSellerProfileResponse, {
    description: 'Updates an existing seller profile (user must own the profile)'
  })
  @UseGuards(JwtAuthGuard)
  async updateSellerProfile(
    @CurrentUser() user: UserPayload,
    @Args('profileId', { type: () => String }) profileId: string,
    @Args('input', { type: () => UpdateSellerProfileInputType }) input: UpdateSellerProfileInputType,
  ): Promise<UpdateSellerProfileResponse> {
    try {
      // Input validation
      if (!profileId || profileId.trim() === '') {
        throw new BadRequestException('Profile ID is required');
      }

      if (!input) {
        throw new BadRequestException('Update input is required');
      }

      // Slug format validation if provided
      if (input.slug && !/^[a-z0-9-]+$/.test(input.slug)) {
        throw new BadRequestException('Slug must contain only lowercase letters, numbers, and hyphens');
      }

      const result = await this.commandBus.execute(
        new UpdateSellerProfileCommand(profileId, user.id, input)
      );
      
      return {
        success: true,
        message: 'Seller profile updated successfully',
        sellerProfile: result.sellerProfile,
      };
    } catch (error) {
      if (error instanceof BadRequestException || error instanceof ForbiddenException) {
        throw error;
      }
      throw new BadRequestException(`Failed to update seller profile: ${error.message}`);
    }
  }

  /**
   * Delete seller profile
   * Requires authentication and ownership of the profile
   * @param user The authenticated user
   * @param profileId The unique identifier of the seller profile
   * @param hardDelete Whether to permanently delete the profile (default: false for soft delete)
   * @returns Success message
   */
  @Mutation(() => DeleteSellerProfileResponse, {
    description: 'Deletes an existing seller profile (soft delete by default)'
  })
  @UseGuards(JwtAuthGuard)
  async deleteSellerProfile(
    @CurrentUser() user: UserPayload,
    @Args('profileId', { type: () => String }) profileId: string,
    @Args('hardDelete', { type: () => Boolean, nullable: true, defaultValue: false }) hardDelete?: boolean,
  ): Promise<DeleteSellerProfileResponse> {
    try {
      // Input validation
      if (!profileId || profileId.trim() === '') {
        throw new BadRequestException('Profile ID is required');
      }

      const result = await this.commandBus.execute(
        new DeleteSellerProfileCommand(profileId, user.id, hardDelete ?? false)
      );
      
      return result;
    } catch (error) {
      if (error instanceof BadRequestException || error instanceof ForbiddenException) {
        throw error;
      }
      throw new BadRequestException(`Failed to delete seller profile: ${error.message}`);
    }
  }

  /**
   * Update verification status
   * Requires admin authentication
   * @param user The authenticated admin user
   * @param profileId The unique identifier of the seller profile
   * @param input Verification status update data
   * @returns The updated seller profile with success message
   */
  @Mutation(() => UpdateSellerProfileResponse, {
    description: 'Updates the verification status of a seller profile (admin only)'
  })
  @UseGuards(JwtAuthGuard)
  async updateVerificationStatus(
    @CurrentUser() user: UserPayload,
    @Args('profileId', { type: () => String }) profileId: string,
    @Args('input', { type: () => UpdateVerificationStatusInput }) input: UpdateVerificationStatusInput,
  ): Promise<UpdateSellerProfileResponse> {
    try {
      // Check if user is admin (adjust based on your auth implementation)
      if (user.roles.includes(UserRole.ADMIN)) {
        throw new ForbiddenException('Only administrators can update verification status');
      }

      // Input validation
      if (!profileId || profileId.trim() === '') {
        throw new BadRequestException('Profile ID is required');
      }

      if (!input) {
        throw new BadRequestException('Verification status input is required');
      }

      if (input.isVerified === undefined || input.isVerified === null) {
        throw new BadRequestException('isVerified field is required');
      }

      const result = await this.commandBus.execute(
        new UpdateVerificationStatusCommand(profileId, user.id, input)
      );
      
      return {
        success: true,
        message: 'Verification status updated successfully',
        sellerProfile: result.sellerProfile,
      };
    } catch (error) {
      if (error instanceof BadRequestException || error instanceof ForbiddenException) {
        throw error;
      }
      throw new BadRequestException(`Failed to update verification status: ${error.message}`);
    }
  }

  /**
   * Update profile visibility
   * Requires authentication and ownership of the profile
   * Only admins can update featured status
   * @param user The authenticated user
   * @param profileId The unique identifier of the seller profile
   * @param input Profile visibility update data
   * @returns The updated seller profile with success message
   */
  @Mutation(() => UpdateSellerProfileResponse, {
    description: 'Updates the visibility settings of a seller profile'
  })
  @UseGuards(JwtAuthGuard)
  async updateProfileVisibility(
    @CurrentUser() user: UserPayload,
    @Args('profileId', { type: () => String }) profileId: string,
    @Args('input', { type: () => UpdateProfileVisibilityInput }) input: UpdateProfileVisibilityInput,
  ): Promise<UpdateSellerProfileResponse> {
    try {
      // Input validation
      if (!profileId || profileId.trim() === '') {
        throw new BadRequestException('Profile ID is required');
      }

      if (!input) {
        throw new BadRequestException('Visibility input is required');
      }

      if (input.isActive === undefined || input.isActive === null) {
        throw new BadRequestException('isActive field is required');
      }

      const isAdmin = user.roles.includes(UserRole.ADMIN);

      const result = await this.commandBus.execute(
        new UpdateProfileVisibilityCommand(profileId, user.id, input, isAdmin)
      );
      
      return {
        success: true,
        message: 'Profile visibility updated successfully',
        sellerProfile: result.sellerProfile,
      };
    } catch (error) {
      if (error instanceof BadRequestException || error instanceof ForbiddenException) {
        throw error;
      }
      throw new BadRequestException(`Failed to update profile visibility: ${error.message}`);
    }
  }

  /**
   * Update payment onboarding status
   * Requires admin/system authentication
   * Used by payment provider webhooks or admin tools
   * @param user The authenticated admin user
   * @param profileId The unique identifier of the seller profile
   * @param input Payment onboarding update data
   * @returns The updated seller profile with success message
   */
  @Mutation(() => UpdateSellerProfileResponse, {
    description: 'Updates the payment provider onboarding status (admin/system only)'
  })
  @UseGuards(JwtAuthGuard)
  async updatePaymentOnboarding(
    @CurrentUser() user: UserPayload,
    @Args('profileId', { type: () => String }) profileId: string,
    @Args('input', { type: () => UpdatePaymentOnboardingInput }) input: UpdatePaymentOnboardingInput,
  ): Promise<UpdateSellerProfileResponse> {
    try {
      // Check if user is admin or system (adjust based on your auth implementation)
      if (user.roles.includes(UserRole.ADMIN)) {
        throw new ForbiddenException('Only administrators or system can update payment onboarding status');
      }

      // Input validation
      if (!profileId || profileId.trim() === '') {
        throw new BadRequestException('Profile ID is required');
      }

      if (!input) {
        throw new BadRequestException('Payment onboarding input is required');
      }

      const result = await this.commandBus.execute(
        new UpdatePaymentOnboardingCommand(profileId, input)
      );
      
      return {
        success: true,
        message: 'Payment onboarding status updated successfully',
        sellerProfile: result.sellerProfile,
      };
    } catch (error) {
      if (error instanceof BadRequestException || error instanceof ForbiddenException) {
        throw error;
      }
      throw new BadRequestException(`Failed to update payment onboarding status: ${error.message}`);
    }
  }
}

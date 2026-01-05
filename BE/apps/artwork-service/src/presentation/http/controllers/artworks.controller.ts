import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { ApiBody, ApiNotFoundResponse, ApiOperation, ApiParam, ApiResponse, ApiQuery, ApiTags } from '@nestjs/swagger';
import { v4 as uuidv4 } from 'uuid';

import {
  ArtworkObject,
  CreateArtworkInput,
  UpdateArtworkInput,
  FindManyArtworkInput
} from '../../../domain';
import {
  CreateArtworkCommand,
  UpdateArtworkCommand,
  DeleteArtworkCommand,
  MarkArtworkAsSoldCommand,
  AddImagesToArtworkCommand,
  RemoveImagesFromArtworkCommand,
  UpdateArtworkImagesCommand,
  // Queries
  GetArtworkQuery,
  ListArtworksQuery,
  SearchArtworksQuery,
  FindArtworksByTagsQuery,
  CountArtworksByStatusQuery
} from '../../../application';

/**
 * Controller for artwork management operations
 * Handles REST API endpoints for creating, reading, updating, deleting artworks
 * Provides search, filtering, and status management functionalities
 */
@ApiTags('artworks')
@Controller('artworks')
export class ArtworksController {
  private readonly logger = new Logger(ArtworksController.name);

  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  /**
   * Get a single artwork by ID
   * Retrieves detailed information about a specific artwork
   */
  @Get(':id')
  @ApiOperation({ 
    summary: 'Get artwork by ID',
    description: 'Retrieves detailed information about a specific artwork'
  })
  @ApiParam({ 
    name: 'id', 
    description: 'The unique identifier of the artwork',
    type: 'string'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Artwork retrieved successfully',
    type: ArtworkObject
  })
  @ApiNotFoundResponse({ 
    description: 'Artwork not found' 
  })
  async getArtwork(@Param('id') id: string): Promise<ArtworkObject | null> {
    const requestId = uuidv4();
    this.logger.log(`[ArtworksController] [ReqID: ${requestId}] - Getting artwork by ID: ${id}`);

    try {
      // Input validation
      if (!id || id.trim() === '') {
        throw new BadRequestException('Artwork ID is required');
      }

      if (id.length < 10) {
        throw new BadRequestException('Invalid artwork ID format');
      }

      const result = await this.queryBus.execute(new GetArtworkQuery(id));
      
      if (!result) {
        this.logger.warn(`[ArtworksController] [ReqID: ${requestId}] - Artwork not found: ${id}`);
        return null;
      }

      this.logger.log(`[ArtworksController] [ReqID: ${requestId}] - Artwork retrieved successfully: ${id}`);
      return result;
    } catch (error) {
      // Re-throw known exceptions
      if (error instanceof BadRequestException || error instanceof NotFoundException) {
        throw error;
      }

      this.logger.error(`[ArtworksController] [ReqID: ${requestId}] - Failed to get artwork`, {
        id,
        error: error.message,
        stack: error.stack
      });
      throw new InternalServerErrorException('Failed to retrieve artwork');
    }
  }

  /**
   * Get a list of artworks with optional filtering and pagination
   * Supports filtering by seller, status, price range and other parameters
   */
  @Get()
  @ApiOperation({ 
    summary: 'List artworks',
    description: 'Retrieves a list of artworks with optional filtering and pagination'
  })
  @ApiQuery({ 
    name: 'sellerId', 
    required: false, 
    description: 'Filter by seller ID',
    type: 'string'
  })
  @ApiQuery({ 
    name: 'status', 
    required: false, 
    description: 'Filter by artwork status (available, sold, reserved)',
    type: 'string'
  })
  @ApiQuery({ 
    name: 'skip', 
    required: false, 
    description: 'Number of records to skip for pagination',
    type: 'number'
  })
  @ApiQuery({ 
    name: 'take', 
    required: false, 
    description: 'Maximum number of records to return',
    type: 'number'
  })
  @ApiQuery({ 
    name: 'minPrice', 
    required: false, 
    description: 'Filter by minimum price',
    type: 'number'
  })
  @ApiQuery({ 
    name: 'maxPrice', 
    required: false, 
    description: 'Filter by maximum price',
    type: 'number'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Artworks listed successfully',
    type: [ArtworkObject]
  })
  async listArtworks(@Query() options?: FindManyArtworkInput): Promise<ArtworkObject[]> {
    const requestId = uuidv4();
    this.logger.log(`[ArtworksController] [ReqID: ${requestId}] - Listing artworks`, { options });

    try {
      // Input validation for pagination and filters
      if (options) {
        if (options.skip !== undefined && (options.skip < 0 || !Number.isInteger(options.skip))) {
          throw new BadRequestException('Skip must be a non-negative integer');
        }

        if (options.take !== undefined && (options.take <= 0 || options.take > 100 || !Number.isInteger(options.take))) {
          throw new BadRequestException('Take must be a positive integer not exceeding 100');
        }

        // Validate status if provided
        if (options.status && !['available', 'sold', 'reserved', 'draft'].includes(options.status)) {
          throw new BadRequestException('Invalid status. Allowed values: available, sold, reserved, draft');
        }

        // Validate prices if provided
        if (options.minPrice !== undefined && (options.minPrice < 0 || isNaN(Number(options.minPrice)))) {
          throw new BadRequestException('Min price must be a non-negative number');
        }

        if (options.maxPrice !== undefined && (options.maxPrice < 0 || isNaN(Number(options.maxPrice)))) {
          throw new BadRequestException('Max price must be a non-negative number');
        }

        if (options.minPrice !== undefined && options.maxPrice !== undefined && options.minPrice > options.maxPrice) {
          throw new BadRequestException('Min price cannot be greater than max price');
        }

        // Validate seller ID if provided
        if (options.sellerId && options.sellerId.length < 10) {
          throw new BadRequestException('Invalid seller ID format');
        }
      }

      const result = await this.queryBus.execute(new ListArtworksQuery(options || {}));
      
      this.logger.log(`[ArtworksController] [ReqID: ${requestId}] - Artworks listed successfully`, {
        count: result.length
      });
      
      return result;
    } catch (error) {
      // Re-throw known exceptions
      if (error instanceof BadRequestException) {
        throw error;
      }

      this.logger.error(`[ArtworksController] [ReqID: ${requestId}] - Failed to list artworks`, {
        options,
        error: error.message,
        stack: error.stack
      });
      throw new InternalServerErrorException('Failed to retrieve artworks');
    }
  }

  /**
   * Search artworks by query string
   * Performs text search across artwork titles and descriptions
   */
  @Get('search')
  @ApiOperation({ 
    summary: 'Search artworks',
    description: 'Searches artworks by title, description and other text fields'
  })
  @ApiQuery({ 
    name: 'sellerId', 
    required: true, 
    description: 'The seller ID to search artworks for',
    type: 'string'
  })
  @ApiQuery({ 
    name: 'q', 
    required: true, 
    description: 'Search query string',
    type: 'string'
  })
  @ApiQuery({ 
    name: 'skip', 
    required: false, 
    description: 'Number of records to skip for pagination',
    type: 'number'
  })
  @ApiQuery({ 
    name: 'take', 
    required: false, 
    description: 'Maximum number of records to return',
    type: 'number'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Artworks searched successfully',
    type: [ArtworkObject]
  })
  async searchArtworks(
    @Query('sellerId') sellerId: string,
    @Query('q') query: string,
    @Query('skip') skip?: number,
    @Query('take') take?: number
  ): Promise<ArtworkObject[]> {
    const requestId = uuidv4();
    this.logger.log(`[ArtworksController] [ReqID: ${requestId}] - Searching artworks`, { sellerId, query });

    try {
      // Input validation
      if (!sellerId || sellerId.trim() === '') {
        throw new BadRequestException('Seller ID is required');
      }

      if (sellerId.length < 10) {
        throw new BadRequestException('Invalid seller ID format');
      }

      if (!query || query.trim().length === 0) {
        throw new BadRequestException('Search query cannot be empty');
      }

      if (query.length < 2) {
        throw new BadRequestException('Search query must be at least 2 characters long');
      }

      if (query.length > 100) {
        throw new BadRequestException('Search query must be less than 100 characters');
      }

      // Validate pagination parameters
      if (skip !== undefined && (skip < 0 || !Number.isInteger(skip))) {
        throw new BadRequestException('Skip must be a non-negative integer');
      }

      if (take !== undefined && (take <= 0 || take > 100 || !Number.isInteger(take))) {
        throw new BadRequestException('Take must be a positive integer not exceeding 100');
      }

      const result = await this.queryBus.execute(new SearchArtworksQuery(sellerId, query, { skip, take }));
      
      this.logger.log(`[ArtworksController] [ReqID: ${requestId}] - Artwork search completed`, {
        sellerId,
        query,
        found: result.length
      });
      
      return result;
    } catch (error) {
      // Re-throw known exceptions
      if (error instanceof BadRequestException) {
        throw error;
      }

      this.logger.error(`[ArtworksController] [ReqID: ${requestId}] - Failed to search artworks`, {
        sellerId,
        query,
        error: error.message,
        stack: error.stack
      });
      throw new InternalServerErrorException('Failed to search artworks');
    }
  }

  /**
   * Get artworks by tags
   * Filters artworks by one or more tags
   */
  @Get('by-tags')
  @ApiOperation({ 
    summary: 'Get artworks by tags',
    description: 'Retrieves artworks filtered by specified tags'
  })
  @ApiQuery({ 
    name: 'sellerId', 
    required: true, 
    description: 'The seller ID to get artworks for',
    type: 'string'
  })
  @ApiQuery({ 
    name: 'tagIds', 
    required: true, 
    description: 'Array of tag IDs to filter by',
    type: 'array',
    isArray: true
  })
  @ApiQuery({ 
    name: 'match', 
    required: false, 
    description: 'Match type: any (OR) or all (AND)',
    type: 'string',
    enum: ['any', 'all']
  })
  @ApiQuery({ 
    name: 'skip', 
    required: false, 
    description: 'Number of records to skip for pagination',
    type: 'number'
  })
  @ApiQuery({ 
    name: 'take', 
    required: false, 
    description: 'Maximum number of records to return',
    type: 'number'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Artworks by tags retrieved successfully',
    type: [ArtworkObject]
  })
  async artworksByTags(
    @Query('sellerId') sellerId: string,
    @Query('tagIds') tagIds: string[],
    @Query('match') match: 'any' | 'all' = 'any',
    @Query('skip') skip?: number,
    @Query('take') take?: number
  ): Promise<ArtworkObject[]> {
    const requestId = uuidv4();
    this.logger.log(`[ArtworksController] [ReqID: ${requestId}] - Getting artworks by tags`, {
      sellerId,
      tagCount: tagIds?.length,
      match
    });

    try {
      // Input validation
      if (!sellerId || sellerId.trim() === '') {
        throw new BadRequestException('Seller ID is required');
      }

      if (sellerId.length < 10) {
        throw new BadRequestException('Invalid seller ID format');
      }

      if (!tagIds || !Array.isArray(tagIds) || tagIds.length === 0) {
        return [];
      }

      if (tagIds.length > 50) {
        throw new BadRequestException('Maximum 50 tags can be specified at once');
      }

      // Validate each tag ID
      for (const tagId of tagIds) {
        if (!tagId || tagId.trim() === '') {
          throw new BadRequestException('All tag IDs must be non-empty strings');
        }
        if (tagId.length < 10) {
          throw new BadRequestException('Invalid tag ID format');
        }
      }

      // Validate match parameter
      if (!['any', 'all'].includes(match)) {
        throw new BadRequestException('Match parameter must be either "any" or "all"');
      }

      // Validate pagination parameters
      if (skip !== undefined && (skip < 0 || !Number.isInteger(skip))) {
        throw new BadRequestException('Skip must be a non-negative integer');
      }

      if (take !== undefined && (take <= 0 || take > 100 || !Number.isInteger(take))) {
        throw new BadRequestException('Take must be a positive integer not exceeding 100');
      }

      const result = await this.queryBus.execute(
        new FindArtworksByTagsQuery(sellerId, tagIds, { match }, { skip, take })
      );
      
      this.logger.log(`[ArtworksController] [ReqID: ${requestId}] - Tag-based artwork retrieval completed`, {
        sellerId,
        tagCount: tagIds.length,
        match,
        returned: result.length
      });
      
      return result;
    } catch (error) {
      // Re-throw known exceptions
      if (error instanceof BadRequestException) {
        throw error;
      }

      this.logger.error(`[ArtworksController] [ReqID: ${requestId}] - Failed to get artworks by tags`, {
        sellerId,
        tagCount: tagIds?.length,
        match,
        error: error.message,
        stack: error.stack
      });
      throw new InternalServerErrorException('Failed to retrieve artworks by tags');
    }
  }

  /**
   * Get artwork counts by status for a seller
   * Returns counts of artworks grouped by their status
   */
  @Get('counts/by-status')
  @ApiOperation({ 
    summary: 'Get artwork counts by status',
    description: 'Returns counts of artworks grouped by their status for a specific seller'
  })
  @ApiQuery({ 
    name: 'sellerId', 
    required: true, 
    description: 'The seller ID to get counts for',
    type: 'string'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Artwork counts by status retrieved successfully',
    schema: {
      type: 'string',
      description: 'JSON string containing counts by status'
    }
  })
  async getCountsByStatus(@Query('sellerId') sellerId: string): Promise<string> {
    const requestId = uuidv4();
    this.logger.log(`[ArtworksController] [ReqID: ${requestId}] - Getting artwork counts by status`, { sellerId });

    try {
      // Input validation
      if (!sellerId || sellerId.trim() === '') {
        throw new BadRequestException('Seller ID is required');
      }

      if (sellerId.length < 10) {
        throw new BadRequestException('Invalid seller ID format');
      }

      const result = await this.queryBus.execute(new CountArtworksByStatusQuery(sellerId));
      
      this.logger.log(`[ArtworksController] [ReqID: ${requestId}] - Status count retrieval completed`, {
        sellerId
      });
      
      // Return as JSON string for GraphQL compatibility
      return JSON.stringify(result);
    } catch (error) {
      // Re-throw known exceptions
      if (error instanceof BadRequestException) {
        throw error;
      }

      this.logger.error(`[ArtworksController] [ReqID: ${requestId}] - Failed to get counts by status`, {
        sellerId,
        error: error.message,
        stack: error.stack
      });
      throw new InternalServerErrorException('Failed to retrieve artwork counts by status');
    }
  }

  /**
   * Get artworks by seller
   * Retrieves all artworks for a specific seller
   */
  @Get('seller/:sellerId')
  @ApiOperation({ 
    summary: 'Get artworks by seller',
    description: 'Retrieves all artworks for a specific seller with optional filtering'
  })
  @ApiParam({ 
    name: 'sellerId', 
    description: 'The seller ID to get artworks for',
    type: 'string'
  })
  @ApiQuery({ 
    name: 'status', 
    required: false, 
    description: 'Filter by artwork status',
    type: 'string'
  })
  @ApiQuery({ 
    name: 'skip', 
    required: false, 
    description: 'Number of records to skip for pagination',
    type: 'number'
  })
  @ApiQuery({ 
    name: 'take', 
    required: false, 
    description: 'Maximum number of records to return',
    type: 'number'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Seller artworks retrieved successfully',
    type: [ArtworkObject]
  })
  async getArtworksBySeller(
    @Param('sellerId') sellerId: string,
    @Query() options?: Pick<FindManyArtworkInput, 'status' | 'skip' | 'take'>
  ): Promise<ArtworkObject[]> {
    const requestId = uuidv4();
    this.logger.log(`[ArtworksController] [ReqID: ${requestId}] - Getting artworks by seller`, { sellerId });

    try {
      // Input validation
      if (!sellerId || sellerId.trim() === '') {
        throw new BadRequestException('Seller ID is required');
      }

      if (sellerId.length < 10) {
        throw new BadRequestException('Invalid seller ID format');
      }

      // Validate options
      if (options) {
        if (options.status && !['available', 'sold', 'reserved', 'draft'].includes(options.status)) {
          throw new BadRequestException('Invalid status. Allowed values: available, sold, reserved, draft');
        }

        if (options.skip !== undefined && (options.skip < 0 || !Number.isInteger(options.skip))) {
          throw new BadRequestException('Skip must be a non-negative integer');
        }

        if (options.take !== undefined && (options.take <= 0 || options.take > 100 || !Number.isInteger(options.take))) {
          throw new BadRequestException('Take must be a positive integer not exceeding 100');
        }
      }

      const sellerOptions = { ...options, sellerId };
      const result = await this.queryBus.execute(new ListArtworksQuery(sellerOptions));
      
      this.logger.log(`[ArtworksController] [ReqID: ${requestId}] - Seller artworks retrieved successfully`, {
        sellerId,
        count: result.length
      });
      
      return result;
    } catch (error) {
      // Re-throw known exceptions
      if (error instanceof BadRequestException) {
        throw error;
      }

      this.logger.error(`[ArtworksController] [ReqID: ${requestId}] - Failed to get seller artworks`, {
        sellerId,
        error: error.message,
        stack: error.stack
      });
      throw new InternalServerErrorException('Failed to retrieve seller artworks');
    }
  }

  /**
   * Create a new artwork
   * Creates a new artwork record with the provided details
   */
  @Post()
  @ApiOperation({ 
    summary: 'Create artwork',
    description: 'Creates a new artwork record with the provided details'
  })
  @ApiBody({ 
    type: CreateArtworkInput,
    description: 'Artwork creation data'
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Artwork created successfully',
    type: ArtworkObject
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid input data' 
  })
  async createArtwork(@Body() input: CreateArtworkInput): Promise<ArtworkObject> {
    const requestId = uuidv4();
    this.logger.log(`[ArtworksController] [ReqID: ${requestId}] - Creating artwork`, {
      title: input?.title,
      sellerId: input?.sellerId
    });

    try {
      // Input validation
      if (!input) {
        throw new BadRequestException('Artwork creation input is required');
      }

      if (!input.sellerId || input.sellerId.trim() === '') {
        throw new BadRequestException('Seller ID is required');
      }

      if (!input.title || input.title.trim() === '') {
        throw new BadRequestException('Title is required');
      }

      // Validate seller ID format
      if (input.sellerId.length < 10) {
        throw new BadRequestException('Invalid seller ID format');
      }

      // Title validation
      if (input.title.length > 200) {
        throw new BadRequestException('Title must be less than 200 characters');
      }

      // Description validation
      if (input.description && input.description.length > 2000) {
        throw new BadRequestException('Description must be less than 2000 characters');
      }

      // Price validation
      if (input.price !== undefined) {
        if (isNaN(Number(input.price)) || Number(input.price) < 0) {
          throw new BadRequestException('Price must be a valid positive number');
        }
        if (Number(input.price) > 999999999.99) {
          throw new BadRequestException('Price cannot exceed 999,999,999.99');
        }
      }

      // Status validation if provided
      if (input.status && !['available', 'sold', 'reserved', 'draft'].includes(input.status)) {
        throw new BadRequestException('Invalid status. Allowed values: available, sold, reserved, draft');
      }

      const result = await this.commandBus.execute(new CreateArtworkCommand(input));
      
      this.logger.log(`[ArtworksController] [ReqID: ${requestId}] - Artwork created successfully`, {
        id: result.id,
        title: result.title
      });
      
      return result;
    } catch (error) {
      // Re-throw known exceptions
      if (error instanceof BadRequestException) {
        throw error;
      }

      this.logger.error(`[ArtworksController] [ReqID: ${requestId}] - Failed to create artwork`, {
        title: input?.title,
        sellerId: input?.sellerId,
        error: error.message,
        stack: error.stack
      });
      throw new InternalServerErrorException('Failed to create artwork');
    }
  }

  /**
   * Update an existing artwork
   * Updates artwork details such as title, description, price, etc.
   */
  @Put(':id')
  @ApiOperation({ 
    summary: 'Update artwork',
    description: 'Updates an existing artwork with new information'
  })
  @ApiParam({ 
    name: 'id', 
    description: 'The unique identifier of the artwork to update',
    type: 'string'
  })
  @ApiBody({ 
    type: UpdateArtworkInput,
    description: 'Artwork update data'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Artwork updated successfully',
    type: ArtworkObject
  })
  @ApiNotFoundResponse({ 
    description: 'Artwork not found' 
  })
  async updateArtwork(
    @Param('id') id: string,
    @Body() input: UpdateArtworkInput
  ): Promise<ArtworkObject> {
    const requestId = uuidv4();
    this.logger.log(`[ArtworksController] [ReqID: ${requestId}] - Updating artwork`, { id });

    try {
      // Input validation
      if (!id || id.trim() === '') {
        throw new BadRequestException('Artwork ID is required');
      }

      if (id.length < 10) {
        throw new BadRequestException('Invalid artwork ID format');
      }

      if (!input) {
        throw new BadRequestException('Update input is required');
      }

      // Title validation if provided
      if (input.title !== undefined) {
        if (!input.title || input.title.trim() === '') {
          throw new BadRequestException('Title cannot be empty');
        }
        if (input.title.length > 200) {
          throw new BadRequestException('Title must be less than 200 characters');
        }
      }

      // Description validation if provided
      if (input.description !== undefined && input.description && input.description.length > 2000) {
        throw new BadRequestException('Description must be less than 2000 characters');
      }

      // Price validation if provided
      if (input.price !== undefined) {
        if (isNaN(Number(input.price)) || Number(input.price) < 0) {
          throw new BadRequestException('Price must be a valid positive number');
        }
        if (Number(input.price) > 999999999.99) {
          throw new BadRequestException('Price cannot exceed 999,999,999.99');
        }
      }

      // Status validation if provided
      if (input.status !== undefined && !['available', 'sold', 'reserved', 'draft'].includes(input.status)) {
        throw new BadRequestException('Invalid status. Allowed values: available, sold, reserved, draft');
      }

      const result = await this.commandBus.execute(new UpdateArtworkCommand(id, input));
      
      if (!result) {
        this.logger.warn(`[ArtworksController] [ReqID: ${requestId}] - Artwork not found for update: ${id}`);
        throw new NotFoundException(`Artwork with ID ${id} not found`);
      }

      this.logger.log(`[ArtworksController] [ReqID: ${requestId}] - Artwork updated successfully: ${id}`);
      return result;
    } catch (error) {
      // Re-throw known exceptions
      if (error instanceof BadRequestException || error instanceof NotFoundException) {
        throw error;
      }

      this.logger.error(`[ArtworksController] [ReqID: ${requestId}] - Failed to update artwork`, {
        id,
        error: error.message,
        stack: error.stack
      });
      throw new InternalServerErrorException('Failed to update artwork');
    }
  }

  /**
   * Delete an artwork
   * Permanently removes an artwork from the system
   */
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Delete artwork',
    description: 'Permanently removes an artwork from the system'
  })
  @ApiParam({ 
    name: 'id', 
    description: 'The unique identifier of the artwork to delete',
    type: 'string'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Artwork deleted successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true }
      }
    }
  })
  @ApiNotFoundResponse({ 
    description: 'Artwork not found' 
  })
  async deleteArtwork(@Param('id') id: string): Promise<{ success: boolean }> {
    const requestId = uuidv4();
    this.logger.log(`[ArtworksController] [ReqID: ${requestId}] - Deleting artwork: ${id}`);

    try {
      // Input validation
      if (!id || id.trim() === '') {
        throw new BadRequestException('Artwork ID is required');
      }

      if (id.length < 10) {
        throw new BadRequestException('Invalid artwork ID format');
      }

      const result = await this.commandBus.execute(new DeleteArtworkCommand(id));
      
      if (!result) {
        this.logger.warn(`[ArtworksController] [ReqID: ${requestId}] - Artwork not found for deletion: ${id}`);
        throw new NotFoundException(`Artwork with ID ${id} not found`);
      }

      this.logger.log(`[ArtworksController] [ReqID: ${requestId}] - Artwork deleted successfully: ${id}`);
      return { success: true };
    } catch (error) {
      // Re-throw known exceptions
      if (error instanceof BadRequestException || error instanceof NotFoundException) {
        throw error;
      }

      this.logger.error(`[ArtworksController] [ReqID: ${requestId}] - Failed to delete artwork`, {
        id,
        error: error.message,
        stack: error.stack
      });
      throw new InternalServerErrorException('Failed to delete artwork');
    }
  }

  /**
   * Mark artwork as sold
   * Updates artwork status to sold and records sale information
   */
  @Post(':id/mark-sold')
  @ApiOperation({ 
    summary: 'Mark artwork as sold',
    description: 'Updates artwork status to sold and records the sale quantity'
  })
  @ApiParam({ 
    name: 'id', 
    description: 'The unique identifier of the artwork to mark as sold',
    type: 'string'
  })
  @ApiBody({ 
    description: 'Sale quantity information',
    schema: {
      type: 'object',
      properties: {
        quantity: { 
          type: 'number', 
          description: 'Quantity sold (default: 1)',
          minimum: 1,
          maximum: 1000,
          default: 1
        }
      }
    }
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Artwork marked as sold successfully',
    type: ArtworkObject
  })
  @ApiNotFoundResponse({ 
    description: 'Artwork not found' 
  })
  async markArtworkAsSold(
    @Param('id') id: string,
    @Body() body: { quantity?: number } = { quantity: 1 }
  ): Promise<ArtworkObject> {
    const requestId = uuidv4();
    const quantity = body.quantity || 1;
    this.logger.log(`[ArtworksController] [ReqID: ${requestId}] - Marking artwork as sold`, { id, quantity });

    try {
      // Input validation
      if (!id || id.trim() === '') {
        throw new BadRequestException('Artwork ID is required');
      }

      if (id.length < 10) {
        throw new BadRequestException('Invalid artwork ID format');
      }

      if (quantity !== undefined) {
        if (!Number.isInteger(quantity) || quantity <= 0) {
          throw new BadRequestException('Quantity must be a positive integer');
        }
        if (quantity > 1000) {
          throw new BadRequestException('Quantity cannot exceed 1000');
        }
      }

      const result = await this.commandBus.execute(new MarkArtworkAsSoldCommand(id, quantity));
      
      if (!result) {
        this.logger.warn(`[ArtworksController] [ReqID: ${requestId}] - Artwork not found for marking as sold: ${id}`);
        throw new NotFoundException(`Artwork with ID ${id} not found`);
      }

      this.logger.log(`[ArtworksController] [ReqID: ${requestId}] - Artwork marked as sold successfully: ${id}`, { quantity });
      return result;
    } catch (error) {
      // Re-throw known exceptions
      if (error instanceof BadRequestException || error instanceof NotFoundException) {
        throw error;
      }

      this.logger.error(`[ArtworksController] [ReqID: ${requestId}] - Failed to mark artwork as sold`, {
        id,
        quantity,
        error: error.message,
        stack: error.stack
      });
      throw new InternalServerErrorException('Failed to mark artwork as sold');
    }
  }

  /**
   * Add images to an artwork
   * Supports adding multiple images to an existing artwork with Cloudinary metadata
   */
  @Post(':id/images')
  @ApiOperation({ 
    summary: 'Add images to artwork',
    description: 'Add new images to an existing artwork with Cloudinary integration'
  })
  @ApiParam({ 
    name: 'id', 
    description: 'The unique identifier of the artwork',
    type: 'string'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Images added successfully',
    type: ArtworkObject
  })
  @ApiNotFoundResponse({ 
    description: 'Artwork not found' 
  })
  async addImagesToArtwork(
    @Param('id') id: string,
    @Body() body: { images: any[] }
  ): Promise<ArtworkObject> {
    const requestId = uuidv4();
    this.logger.log(`[ArtworksController] [ReqID: ${requestId}] - Adding images to artwork`, { id, imageCount: body.images?.length });

    try {
      if (!id || id.trim() === '') {
        throw new BadRequestException('Artwork ID is required');
      }

      if (!body.images || !Array.isArray(body.images) || body.images.length === 0) {
        throw new BadRequestException('Images array is required and cannot be empty');
      }

      // Basic image validation
      for (const image of body.images) {
        if (!image.publicId || !image.secureUrl) {
          throw new BadRequestException('Each image must have publicId and secureUrl');
        }
      }

      const result = await this.commandBus.execute(new AddImagesToArtworkCommand(id, body.images));
      
      if (!result) {
        this.logger.warn(`[ArtworksController] [ReqID: ${requestId}] - Artwork not found: ${id}`);
        throw new NotFoundException(`Artwork with ID ${id} not found`);
      }

      this.logger.log(`[ArtworksController] [ReqID: ${requestId}] - Images added successfully to artwork: ${id}`, { 
        imageCount: body.images.length,
        totalImages: result.images?.length 
      });
      return result;
    } catch (error) {
      this.logger.error(`[ArtworksController] [ReqID: ${requestId}] - Failed to add images to artwork`, error.stack);
      if (error instanceof BadRequestException || error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to add images to artwork');
    }
  }

  /**
   * Remove images from an artwork
   * Safely removes images and deletes them from Cloudinary storage
   */
  @Delete(':id/images')
  @ApiOperation({ 
    summary: 'Remove images from artwork',
    description: 'Remove specific images from an artwork and delete from Cloudinary'
  })
  @ApiParam({ 
    name: 'id', 
    description: 'The unique identifier of the artwork',
    type: 'string'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Images removed successfully',
    type: ArtworkObject
  })
  @ApiNotFoundResponse({ 
    description: 'Artwork not found' 
  })
  async removeImagesFromArtwork(
    @Param('id') id: string,
    @Body() body: { imageIds: string[] }
  ): Promise<ArtworkObject> {
    const requestId = uuidv4();
    this.logger.log(`[ArtworksController] [ReqID: ${requestId}] - Removing images from artwork`, { id, imageCount: body.imageIds?.length });

    try {
      if (!id || id.trim() === '') {
        throw new BadRequestException('Artwork ID is required');
      }

      if (!body.imageIds || !Array.isArray(body.imageIds) || body.imageIds.length === 0) {
        throw new BadRequestException('Image IDs array is required and cannot be empty');
      }

      const result = await this.commandBus.execute(new RemoveImagesFromArtworkCommand(id, body.imageIds));
      
      if (!result) {
        this.logger.warn(`[ArtworksController] [ReqID: ${requestId}] - Artwork not found: ${id}`);
        throw new NotFoundException(`Artwork with ID ${id} not found`);
      }

      this.logger.log(`[ArtworksController] [ReqID: ${requestId}] - Images removed successfully from artwork: ${id}`, {
        removedCount: body.imageIds.length,
        remainingImages: result.images?.length
      });
      return result;
    } catch (error) {
      this.logger.error(`[ArtworksController] [ReqID: ${requestId}] - Failed to remove images from artwork`, error.stack);
      if (error instanceof BadRequestException || error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to remove images from artwork');
    }
  }

  /**
   * Update artwork images
   * Replaces all artwork images with new set and cleans up old images from Cloudinary
   */
  @Put(':id/images')
  @ApiOperation({ 
    summary: 'Update artwork images',
    description: 'Replace all artwork images with new set and cleanup old ones from Cloudinary'
  })
  @ApiParam({ 
    name: 'id', 
    description: 'The unique identifier of the artwork',
    type: 'string'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Images updated successfully',
    type: ArtworkObject
  })
  @ApiNotFoundResponse({ 
    description: 'Artwork not found' 
  })
  async updateArtworkImages(
    @Param('id') id: string,
    @Body() body: { images: any[] }
  ): Promise<ArtworkObject> {
    const requestId = uuidv4();
    this.logger.log(`[ArtworksController] [ReqID: ${requestId}] - Updating artwork images`, { id, imageCount: body.images?.length });

    try {
      if (!id || id.trim() === '') {
        throw new BadRequestException('Artwork ID is required');
      }

      if (!body.images || !Array.isArray(body.images)) {
        throw new BadRequestException('Images array is required');
      }

      // Basic image validation
      for (const image of body.images) {
        if (!image.publicId || !image.secureUrl) {
          throw new BadRequestException('Each image must have publicId and secureUrl');
        }
      }

      const result = await this.commandBus.execute(new UpdateArtworkImagesCommand(id, body.images));
      
      if (!result) {
        this.logger.warn(`[ArtworksController] [ReqID: ${requestId}] - Artwork not found: ${id}`);
        throw new NotFoundException(`Artwork with ID ${id} not found`);
      }

      this.logger.log(`[ArtworksController] [ReqID: ${requestId}] - Artwork images updated successfully: ${id}`, {
        newImageCount: body.images.length,
        totalImages: result.images?.length
      });
      return result;
    } catch (error) {
      this.logger.error(`[ArtworksController] [ReqID: ${requestId}] - Failed to update artwork images`, error.stack);
      if (error instanceof BadRequestException || error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to update artwork images');
    }
  }
}

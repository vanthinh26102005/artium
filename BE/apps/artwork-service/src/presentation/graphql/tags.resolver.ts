import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { BadRequestException, InternalServerErrorException, Logger, NotFoundException } from '@nestjs/common';
import {
  CreateTagInput,
  TagObject,
  UpdateTagInput,
} from '../../domain';
import {
  CreateTagCommand,
  DeleteTagCommand,
  GetTagQuery,
  ListTagsQuery,
  SearchTagsQuery,
  UpdateTagCommand,
} from '../../application';
import { CommandBus, QueryBus } from '@nestjs/cqrs';

@Resolver(() => TagObject)
export class TagsResolver {
  private readonly logger = new Logger(TagsResolver.name);

  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  // Query Operations
  /**
   * Retrieves a single tag by its ID.
   * @param id The ID of the tag to retrieve.
   * @returns The tag, or null if not found.
   */
  @Query(() => TagObject, { name: 'tag', nullable: true })
  async getTag(@Args('id') id: string) {
    try {
      if (!id) throw new BadRequestException('Tag ID is required');

      this.logger.debug(`Fetching tag: id=${id}`);
      const tag = await this.queryBus.execute(new GetTagQuery(id));
      
      if (!tag) {
        this.logger.warn(`Tag not found: id=${id}`);
        return null;
      }

      return tag;
    } catch (error) {
      this.logger.error(`Failed to retrieve tag id=${id}`, error.stack);
      
      if (error instanceof BadRequestException) {
        throw error;
      }
      
      throw new InternalServerErrorException('Failed to retrieve tag');
    }
  }

  /**
   * Retrieves a list of tags, with optional filtering and pagination.
   * @param sellerId The ID of the seller to filter by.
   * @param status The status of the tags to filter by.
   * @param skip The number of items to skip for pagination.
   * @param take The number of items to take for pagination.
   * @returns A list of tags.
   */
  @Query(() => [TagObject], { name: 'tags' })
  async listTags(
    @Args('sellerId', { nullable: true }) sellerId?: string,
    @Args('status', { nullable: true }) status?: string,
    @Args('skip', { nullable: true }) skip?: number,
    @Args('take', { nullable: true }) take?: number,
  ) {
    try {
      this.logger.debug(`Listing tags with filters`, { sellerId, status, skip, take });

      return await this.queryBus.execute(
        new ListTagsQuery({ sellerId, status, skip, take }),
      );
    } catch (error) {
      this.logger.error('Failed to list tags', error.stack);
      throw new InternalServerErrorException('Failed to list tags');
    }
  }

  /**
   * Searches for tags based on a query string.
   * @param q The search query.
   * @param sellerId The ID of the seller to search within.
   * @param limit The maximum number of results to return.
   * @returns A list of tags that match the search query.
   */
  @Query(() => [TagObject], { name: 'searchTags' })
  async searchTags(
    @Args('q') q: string,
    @Args('sellerId', { nullable: true }) sellerId?: string,
    @Args('limit', { nullable: true }) limit: number = 10,
  ) {
    try {
      if (!q || q.trim().length === 0) {
        throw new BadRequestException('Search query must not be empty');
      }

      this.logger.debug(`Searching tags`, { query: q, sellerId, limit });

      return await this.queryBus.execute(
        new SearchTagsQuery(sellerId ?? null, q.trim(), limit),
      );
    } catch (error) {
      this.logger.error('Failed to search tags', error.stack);
      
      if (error instanceof BadRequestException) {
        throw error;
      }
      
      throw new InternalServerErrorException('Failed to search tags');
    }
  }

  // Mutation Operations
  /**
   * Creates a new tag.
   * @param input The data for the new tag.
   * @returns The newly created tag.
   */
  @Mutation(() => TagObject)
  async createTag(@Args('input') input: CreateTagInput) {
    try {
      // Validate input
      this.validateCreateTagInput(input);

      this.logger.debug(`Creating tag with name=${input.name}`);
      
      const result = await this.commandBus.execute(
        new CreateTagCommand(input),
      );

      this.logger.log(`Successfully created tag id=${result.id}`);
      return result;
    } catch (error) {
      this.logger.error(`Failed to create tag`, error.message);
      
      if (error instanceof BadRequestException) {
        throw error;
      }
      
      throw new InternalServerErrorException('Failed to create tag');
    }
  }

  /**
   * Updates an existing tag.
   * @param id The ID of the tag to update.
   * @param input The data to update the tag with.
   * @returns The updated tag.
   */
  @Mutation(() => TagObject)
  async updateTag(
    @Args('id') id: string,
    @Args('input') input: UpdateTagInput,
  ) {
    try {
      if (!id) {
        throw new BadRequestException('Tag ID is required');
      }

      // Validate input
      this.validateUpdateTagInput(input);

      this.logger.debug(`Updating tag id=${id}`);
      
      const updated = await this.commandBus.execute(
        new UpdateTagCommand(id, input),
      );

      if (!updated) {
        this.logger.warn(`Tag not found for update id=${id}`);
        throw new NotFoundException(`Tag with ID ${id} not found`);
      }

      this.logger.log(`Successfully updated tag id=${id}`);
      return updated;
    } catch (error) {
      this.logger.error(`Failed to update tag id=${id}`, error.stack);
      
      if (error instanceof BadRequestException || error instanceof NotFoundException) {
        throw error;
      }
      
      throw new InternalServerErrorException('Failed to update tag');
    }
  }

  /**
   * Deletes a tag.
   * @param id The ID of the tag to delete.
   * @returns A boolean indicating whether the deletion was successful.
   */
  @Mutation(() => Boolean)
  async deleteTag(@Args('id') id: string) {
    try {
      if (!id) {
        throw new BadRequestException('Tag ID is required');
      }

      this.logger.debug(`Deleting tag id=${id}`);
      
      const deleted = await this.commandBus.execute(new DeleteTagCommand(id));
      
      if (!deleted) {
        this.logger.warn(`Tag not found for deletion id=${id}`);
        throw new NotFoundException(`Tag with ID ${id} not found`);
      }

      this.logger.log(`Successfully deleted tag id=${id}`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to delete tag id=${id}`, error.stack);
      
      if (error instanceof BadRequestException || error instanceof NotFoundException) {
        throw error;
      }
      
      throw new InternalServerErrorException('Failed to delete tag');
    }
  }

  // Private validation methods
  private validateCreateTagInput(input: CreateTagInput): void {
    if (!input?.name || input.name.trim().length === 0) {
      throw new BadRequestException('Tag name is required');
    }

    if (input.name.length > 100) {
      throw new BadRequestException('Tag name must be less than 100 characters');
    }

    // Check for valid characters
    const validNamePattern = /^[a-zA-Z0-9\s\-_]+$/;
    if (!validNamePattern.test(input.name.trim())) {
      throw new BadRequestException('Tag name can only contain letters, numbers, spaces, hyphens, and underscores');
    }
  }

  private validateUpdateTagInput(input: UpdateTagInput): void {
    if (Object.keys(input || {}).length === 0) {
      throw new BadRequestException('At least one field must be provided for update');
    }

    if (input?.name) {
      if (input.name.trim().length === 0) {
        throw new BadRequestException('Tag name cannot be empty');
      }

      if (input.name.length > 100) {
        throw new BadRequestException('Tag name must be less than 100 characters');
      }

      const validNamePattern = /^[a-zA-Z0-9\s\-_]+$/;
      if (!validNamePattern.test(input.name.trim())) {
        throw new BadRequestException('Tag name can only contain letters, numbers, spaces, hyphens, and underscores');
      }
    }

    if (input?.status) {
      const validStatuses = ['ACTIVE', 'INACTIVE'];
      if (!validStatuses.includes(input.status)) {
        throw new BadRequestException(`Status must be one of: ${validStatuses.join(', ')}`);
      }
    }
  }
}

import {
  BadRequestException,
  Body,
  Controller,
  HttpException,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  Param,
  Query,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { ApiTags } from '@nestjs/swagger';
import { v4 as uuidv4 } from 'uuid';

import {
  CreateTagInput,
  FindTagsArgs,
  TagObject,
  UpdateTagInput,
} from '../../domain';

import { MessagePattern } from '@nestjs/microservices';
import {
  CreateTagCommand,
  DeleteTagCommand,
  GetTagQuery,
  ListTagsQuery,
  SearchTagsQuery,
  UpdateTagCommand,
} from '../../application';

@ApiTags('tags')
@Controller('tags')
export class TagsMicroserviceController {
  private readonly logger = new Logger(TagsMicroserviceController.name);

  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @MessagePattern({ cmd: 'get_tag' })
  async getTag(@Param('id') id: string): Promise<TagObject | null> {
    const requestId = uuidv4();
    this.logger.log(
      `[TagsController] [ReqID: ${requestId}] - Getting tag by ID: ${id}`,
    );

    try {
      if (!id || id.trim() === '') {
        throw new BadRequestException('Tag ID is required');
      }

      if (id.length < 10) {
        throw new BadRequestException('Invalid tag ID format');
      }

      const tag = await this.queryBus.execute(new GetTagQuery(id));

      if (!tag) {
        this.logger.warn(
          `[TagsController] [ReqID: ${requestId}] - Tag not found: ${id}`,
        );
        return null;
      }

      this.logger.log(
        `[TagsController] [ReqID: ${requestId}] - Tag retrieved successfully: ${id}`,
      );
      return tag;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        `[TagsController] [ReqID: ${requestId}] - Unexpected error: get tag`,
        {
          id,
          error: error.message,
          stack: error.stack,
        },
      );
      throw new InternalServerErrorException('Failed to retrieve tag');
    }
  }

  @MessagePattern({ cmd: 'get_tags' })
  async getTags(@Query() filters?: FindTagsArgs): Promise<TagObject[]> {
    const requestId = uuidv4();
    this.logger.log(`[TagsController] [ReqID: ${requestId}] - Listing tags`, {
      filters,
    });

    try {
      if (filters) {
        if (
          filters.skip !== undefined &&
          (filters.skip < 0 || !Number.isInteger(filters.skip))
        ) {
          throw new BadRequestException('Skip must be a non-negative integer');
        }

        if (
          filters.take !== undefined &&
          (filters.take <= 0 ||
            filters.take > 100 ||
            !Number.isInteger(filters.take))
        ) {
          throw new BadRequestException(
            'Take must be a positive integer not exceeding 100',
          );
        }

        if (filters.sellerId && filters.sellerId.length < 10) {
          throw new BadRequestException('Invalid seller ID format');
        }

        if (
          filters.status &&
          !['ACTIVE', 'INACTIVE'].includes(filters.status)
        ) {
          throw new BadRequestException(
            'Status must be either ACTIVE or INACTIVE',
          );
        }
      }

      const tags = await this.queryBus.execute(
        new ListTagsQuery(filters || {}),
      );

      this.logger.log(
        `[TagsController] [ReqID: ${requestId}] - Tags listed successfully`,
        {
          count: tags.length,
        },
      );

      return tags;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        `[TagsController] [ReqID: ${requestId}] - Unexpected error: list tags`,
        {
          filters,
          error: error.message,
          stack: error.stack,
        },
      );
      throw new InternalServerErrorException('Failed to retrieve tags');
    }
  }

  @MessagePattern({ cmd: 'search_tags' })
  async searchTags(
    @Param('query') query: string,
    @Query('sellerId') sellerId?: string,
    @Query('limit') limit?: number,
  ): Promise<TagObject[]> {
    const requestId = uuidv4();
    this.logger.log(`[TagsController] [ReqID: ${requestId}] - Searching tags`, {
      query,
      sellerId,
      limit,
    });

    try {
      if (!query || query.trim().length === 0) {
        throw new BadRequestException('Search query must not be empty');
      }

      if (query.length > 100) {
        throw new BadRequestException(
          'Search query must be less than 100 characters',
        );
      }

      if (sellerId && sellerId.length < 10) {
        throw new BadRequestException('Invalid seller ID format');
      }

      const limitNum = limit ? parseInt(String(limit), 10) : 10;
      if (isNaN(limitNum) || limitNum <= 0 || limitNum > 100) {
        throw new BadRequestException(
          'Limit must be a positive integer not exceeding 100',
        );
      }

      const tags = await this.queryBus.execute(
        new SearchTagsQuery(sellerId || null, query.trim(), limitNum),
      );

      this.logger.log(
        `[TagsController] [ReqID: ${requestId}] - Tag search completed`,
        {
          query,
          found: tags.length,
        },
      );

      return tags;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        `[TagsController] [ReqID: ${requestId}] - Unexpected error: search tags`,
        {
          query,
          error: error.message,
          stack: error.stack,
        },
      );
      throw new InternalServerErrorException('Failed to search tags');
    }
  }

  @MessagePattern({ cmd: 'create_tag' })
  async createTag(@Body() input: CreateTagInput): Promise<TagObject> {
    const requestId = uuidv4();
    this.logger.log(`[TagsController] [ReqID: ${requestId}] - Creating tag`, {
      name: input?.name,
    });

    try {
      if (!input) {
        throw new BadRequestException('Tag creation input is required');
      }

      if (!input.name || input.name.trim().length === 0) {
        throw new BadRequestException('Tag name is required');
      }

      if (input.name.length > 100) {
        throw new BadRequestException(
          'Tag name must be less than 100 characters',
        );
      }

      const validNamePattern = /^[a-zA-Z0-9\s\-_]+$/;
      if (!validNamePattern.test(input.name.trim())) {
        throw new BadRequestException(
          'Tag name can only contain letters, numbers, spaces, hyphens, and underscores',
        );
      }

      if (input.sellerId && input.sellerId.length < 10) {
        throw new BadRequestException('Invalid seller ID format');
      }

      if (input.status && !['ACTIVE', 'INACTIVE'].includes(input.status)) {
        throw new BadRequestException(
          'Status must be either ACTIVE or INACTIVE',
        );
      }

      const result = await this.commandBus.execute(new CreateTagCommand(input));

      this.logger.log(
        `[TagsController] [ReqID: ${requestId}] - Tag created successfully`,
        {
          id: result.id,
          name: result.name,
        },
      );

      return result;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        `[TagsController] [ReqID: ${requestId}] - Unexpected error: create tag`,
        {
          name: input?.name,
          error: error.message,
          stack: error.stack,
        },
      );
      throw new InternalServerErrorException('Failed to create tag');
    }
  }

  @MessagePattern({ cmd: 'update_tag' })
  async updateTag(
    @Param('id') id: string,
    @Body() input: UpdateTagInput,
  ): Promise<TagObject> {
    const requestId = uuidv4();
    this.logger.log(
      `[TagsController] [ReqID: ${requestId}] - Updating tag: ${id}`,
    );

    try {
      if (!id || id.trim() === '') {
        throw new BadRequestException('Tag ID is required');
      }

      if (id.length < 10) {
        throw new BadRequestException('Invalid tag ID format');
      }

      if (!input || Object.keys(input).length === 0) {
        throw new BadRequestException(
          'At least one field must be provided for update',
        );
      }

      if (input.name !== undefined) {
        if (!input.name || input.name.trim().length === 0) {
          throw new BadRequestException('Tag name cannot be empty');
        }

        if (input.name.length > 100) {
          throw new BadRequestException(
            'Tag name must be less than 100 characters',
          );
        }

        const validNamePattern = /^[a-zA-Z0-9\s\-_]+$/;
        if (!validNamePattern.test(input.name.trim())) {
          throw new BadRequestException(
            'Tag name can only contain letters, numbers, spaces, hyphens, and underscores',
          );
        }
      }

      if (input.status && !['ACTIVE', 'INACTIVE'].includes(input.status)) {
        throw new BadRequestException(
          'Status must be either ACTIVE or INACTIVE',
        );
      }

      const updated = await this.commandBus.execute(
        new UpdateTagCommand(id, input),
      );

      if (!updated) {
        this.logger.warn(
          `[TagsController] [ReqID: ${requestId}] - Tag not found for update: ${id}`,
        );
        throw new NotFoundException(`Tag with ID ${id} not found`);
      }

      this.logger.log(
        `[TagsController] [ReqID: ${requestId}] - Tag updated successfully: ${id}`,
      );
      return updated;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        `[TagsController] [ReqID: ${requestId}] - Unexpected error: update tag`,
        {
          id,
          error: error.message,
          stack: error.stack,
        },
      );
      throw new InternalServerErrorException('Failed to update tag');
    }
  }

  @MessagePattern({ cmd: 'delete_tag' })
  async deleteTag(@Param('id') id: string): Promise<{ success: boolean }> {
    const requestId = uuidv4();
    this.logger.log(
      `[TagsController] [ReqID: ${requestId}] - Deleting tag: ${id}`,
    );

    try {
      if (!id || id.trim() === '') {
        throw new BadRequestException('Tag ID is required');
      }

      if (id.length < 10) {
        throw new BadRequestException('Invalid tag ID format');
      }

      const deleted = await this.commandBus.execute(new DeleteTagCommand(id));

      if (!deleted) {
        this.logger.warn(
          `[TagsController] [ReqID: ${requestId}] - Tag not found for deletion: ${id}`,
        );
        throw new NotFoundException(`Tag with ID ${id} not found`);
      }

      this.logger.log(
        `[TagsController] [ReqID: ${requestId}] - Tag deleted successfully: ${id}`,
      );
      return { success: true };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        `[TagsController] [ReqID: ${requestId}] - Unexpected error: delete tag`,
        {
          id,
          error: error.message,
          stack: error.stack,
        },
      );
      throw new InternalServerErrorException('Failed to delete tag');
    }
  }
}

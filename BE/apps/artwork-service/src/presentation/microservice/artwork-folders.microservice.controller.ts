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
  ArtworkFolderObject,
  ArtworkObject,
  CreateArtworkFolderInput,
  MoveFolderInput,
  UpdateArtworkFolderInput,
} from '../../domain';

import { MessagePattern } from '@nestjs/microservices';
import {
  CountArtworksInFolderQuery,
  CreateArtworkFolderCommand,
  CreateDefaultRootFolderCommand,
  DeleteArtworkFolderCommand,
  FindArtworksInFolderQuery,
  GetArtworkFolderQuery,
  GetFolderTreeQuery,
  ListArtworkFoldersQuery,
  MoveArtworkFolderCommand,
  ReorderFoldersCommand,
  ToggleFolderVisibilityCommand,
  UpdateArtworkFolderCommand,
} from '../../application';

@ApiTags('artwork-folders')
@Controller('artwork-folders')
export class ArtworkFoldersMicroserviceController {
  private readonly logger = new Logger(
    ArtworkFoldersMicroserviceController.name,
  );

  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @MessagePattern({ cmd: 'get_artwork_folder' })
  async getArtworkFolder(
    @Param('id') id: string,
  ): Promise<ArtworkFolderObject | null> {
    const requestId = uuidv4();
    this.logger.log(
      `[ArtworkFoldersController] [ReqID: ${requestId}] - Getting artwork folder by ID: ${id}`,
    );

    try {
      if (!id || id.trim() === '') {
        throw new BadRequestException('Folder ID is required');
      }

      if (id.length < 10) {
        throw new BadRequestException('Invalid folder ID format');
      }

      const folder = await this.queryBus.execute(new GetArtworkFolderQuery(id));

      if (!folder) {
        this.logger.warn(
          `[ArtworkFoldersController] [ReqID: ${requestId}] - Artwork folder not found: ${id}`,
        );
        return null;
      }

      this.logger.log(
        `[ArtworkFoldersController] [ReqID: ${requestId}] - Artwork folder retrieved successfully: ${id}`,
      );
      return folder;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        `[ArtworkFoldersController] [ReqID: ${requestId}] - Unexpected error: get artwork folder`,
        {
          id,
          error: error.message,
          stack: error.stack,
        },
      );
      throw new InternalServerErrorException(
        'Failed to retrieve artwork folder',
      );
    }
  }

  @MessagePattern({ cmd: 'get_artwork_folders' })
  async getArtworkFolders(
    @Query('sellerId') sellerId?: string,
    @Query('parentId') parentId?: string,
    @Query('includeCounts') includeCounts?: string,
  ): Promise<ArtworkFolderObject[]> {
    const requestId = uuidv4();
    const includeCountsBool = includeCounts === 'true' || includeCounts === '1';
    const options = { sellerId, parentId };

    this.logger.log(
      `[ArtworkFoldersController] [ReqID: ${requestId}] - Listing artwork folders`,
      {
        options,
        includeCounts: includeCountsBool,
      },
    );

    try {
      if (sellerId && sellerId.length < 10) {
        throw new BadRequestException('Invalid seller ID format');
      }

      const folders = await this.queryBus.execute(
        new ListArtworkFoldersQuery(options, includeCountsBool),
      );

      this.logger.log(
        `[ArtworkFoldersController] [ReqID: ${requestId}] - Artwork folders listed successfully`,
        {
          count: folders.length,
          withCounts: includeCountsBool,
        },
      );

      return folders;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        `[ArtworkFoldersController] [ReqID: ${requestId}] - Unexpected error: list artwork folders`,
        {
          options,
          error: error.message,
          stack: error.stack,
        },
      );
      throw new InternalServerErrorException(
        'Failed to retrieve artwork folders',
      );
    }
  }

  @MessagePattern({ cmd: 'get_folder_tree' })
  async getFolderTree(
    @Param('sellerId') sellerId: string,
  ): Promise<ArtworkFolderObject[]> {
    const requestId = uuidv4();
    this.logger.log(
      `[ArtworkFoldersController] [ReqID: ${requestId}] - Getting folder tree for seller: ${sellerId}`,
    );

    try {
      if (!sellerId || sellerId.trim() === '') {
        throw new BadRequestException('Seller ID is required');
      }

      if (sellerId.length < 10) {
        throw new BadRequestException('Invalid seller ID format');
      }

      const tree = await this.queryBus.execute(
        new GetFolderTreeQuery(sellerId),
      );

      this.logger.log(
        `[ArtworkFoldersController] [ReqID: ${requestId}] - Folder tree retrieved successfully`,
        {
          sellerId,
          rootCount: tree.length,
        },
      );

      return tree;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        `[ArtworkFoldersController] [ReqID: ${requestId}] - Unexpected error: get folder tree`,
        {
          sellerId,
          error: error.message,
          stack: error.stack,
        },
      );
      throw new InternalServerErrorException('Failed to retrieve folder tree');
    }
  }

  @MessagePattern({ cmd: 'find_artworks_in_folder' })
  async findArtworksInFolder(
    @Param('folderId') folderId: string,
  ): Promise<ArtworkObject[]> {
    const requestId = uuidv4();
    this.logger.log(
      `[ArtworkFoldersController] [ReqID: ${requestId}] - Getting artworks in folder: ${folderId}`,
    );

    try {
      if (!folderId || folderId.trim() === '') {
        throw new BadRequestException('Folder ID is required');
      }

      if (folderId.length < 10) {
        throw new BadRequestException('Invalid folder ID format');
      }

      const artworks = await this.queryBus.execute(
        new FindArtworksInFolderQuery(folderId),
      );

      this.logger.log(
        `[ArtworkFoldersController] [ReqID: ${requestId}] - Artworks in folder retrieved successfully`,
        {
          folderId,
          count: artworks.length,
        },
      );

      return artworks;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        `[ArtworkFoldersController] [ReqID: ${requestId}] - Unexpected error: get artworks in folder`,
        {
          folderId,
          error: error.message,
          stack: error.stack,
        },
      );
      throw new InternalServerErrorException(
        'Failed to retrieve artworks in folder',
      );
    }
  }

  @MessagePattern({ cmd: 'count_artworks_in_folder' })
  async countArtworksInFolder(
    @Param('folderId') folderId: string,
  ): Promise<number> {
    const requestId = uuidv4();
    this.logger.log(
      `[ArtworkFoldersController] [ReqID: ${requestId}] - Counting artworks in folder: ${folderId}`,
    );

    try {
      if (!folderId || folderId.trim() === '') {
        throw new BadRequestException('Folder ID is required');
      }

      if (folderId.length < 10) {
        throw new BadRequestException('Invalid folder ID format');
      }

      const count = await this.queryBus.execute(
        new CountArtworksInFolderQuery(folderId),
      );

      this.logger.log(
        `[ArtworkFoldersController] [ReqID: ${requestId}] - Artwork count retrieved successfully`,
        {
          folderId,
          count,
        },
      );

      return count;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        `[ArtworkFoldersController] [ReqID: ${requestId}] - Unexpected error: count artworks in folder`,
        {
          folderId,
          error: error.message,
          stack: error.stack,
        },
      );
      throw new InternalServerErrorException(
        'Failed to count artworks in folder',
      );
    }
  }

  @MessagePattern({ cmd: 'create_artwork_folder' })
  async createArtworkFolder(
    @Body() input: CreateArtworkFolderInput,
  ): Promise<ArtworkFolderObject> {
    const requestId = uuidv4();
    this.logger.log(
      `[ArtworkFoldersController] [ReqID: ${requestId}] - Creating artwork folder`,
      {
        sellerId: input?.sellerId,
        name: input?.name,
      },
    );

    try {
      if (!input) {
        throw new BadRequestException('Folder creation input is required');
      }

      if (!input.sellerId || input.sellerId.trim() === '') {
        throw new BadRequestException('Seller ID is required');
      }

      if (!input.name || input.name.trim() === '') {
        throw new BadRequestException('Folder name is required');
      }

      if (input.sellerId.length < 10) {
        throw new BadRequestException('Invalid seller ID format');
      }

      if (input.name.length > 100) {
        throw new BadRequestException(
          'Folder name must be less than 100 characters',
        );
      }

      if (input.parentId && input.parentId.length < 10) {
        throw new BadRequestException('Invalid parent folder ID format');
      }

      const created = await this.commandBus.execute(
        new CreateArtworkFolderCommand(input),
      );

      this.logger.log(
        `[ArtworkFoldersController] [ReqID: ${requestId}] - Artwork folder created successfully`,
        {
          id: created.id,
          name: created.name,
        },
      );

      return created;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        `[ArtworkFoldersController] [ReqID: ${requestId}] - Unexpected error: create artwork folder`,
        {
          sellerId: input?.sellerId,
          name: input?.name,
          error: error.message,
          stack: error.stack,
        },
      );
      throw new InternalServerErrorException('Failed to create artwork folder');
    }
  }

  @MessagePattern({ cmd: 'update_artwork_folder' })
  async updateArtworkFolder(
    @Param('id') id: string,
    @Body() input: UpdateArtworkFolderInput,
  ): Promise<ArtworkFolderObject> {
    const requestId = uuidv4();
    this.logger.log(
      `[ArtworkFoldersController] [ReqID: ${requestId}] - Updating artwork folder: ${id}`,
    );

    try {
      if (!id || id.trim() === '') {
        throw new BadRequestException('Folder ID is required');
      }

      if (id.length < 10) {
        throw new BadRequestException('Invalid folder ID format');
      }

      if (!input) {
        throw new BadRequestException('Update input is required');
      }

      if (input.name !== undefined) {
        if (!input.name || input.name.trim() === '') {
          throw new BadRequestException('Folder name cannot be empty');
        }
        if (input.name.length > 100) {
          throw new BadRequestException(
            'Folder name must be less than 100 characters',
          );
        }
      }

      if (
        input.parentId !== undefined &&
        input.parentId &&
        input.parentId.length < 10
      ) {
        throw new BadRequestException('Invalid parent folder ID format');
      }

      const updated = await this.commandBus.execute(
        new UpdateArtworkFolderCommand(id, input),
      );

      if (!updated) {
        this.logger.warn(
          `[ArtworkFoldersController] [ReqID: ${requestId}] - Artwork folder not found for update: ${id}`,
        );
        throw new NotFoundException(`Artwork folder with ID ${id} not found`);
      }

      this.logger.log(
        `[ArtworkFoldersController] [ReqID: ${requestId}] - Artwork folder updated successfully: ${id}`,
      );
      return updated;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        `[ArtworkFoldersController] [ReqID: ${requestId}] - Unexpected error: update artwork folder`,
        {
          id,
          error: error.message,
          stack: error.stack,
        },
      );
      throw new InternalServerErrorException('Failed to update artwork folder');
    }
  }

  @MessagePattern({ cmd: 'delete_artwork_folder' })
  async deleteArtworkFolder(
    @Param('id') id: string,
  ): Promise<{ success: boolean }> {
    const requestId = uuidv4();
    this.logger.log(
      `[ArtworkFoldersController] [ReqID: ${requestId}] - Deleting artwork folder: ${id}`,
    );

    try {
      if (!id || id.trim() === '') {
        throw new BadRequestException('Folder ID is required');
      }

      if (id.length < 10) {
        throw new BadRequestException('Invalid folder ID format');
      }

      const result = await this.commandBus.execute(
        new DeleteArtworkFolderCommand(id),
      );

      if (!result) {
        this.logger.warn(
          `[ArtworkFoldersController] [ReqID: ${requestId}] - Artwork folder not found for deletion: ${id}`,
        );
        throw new NotFoundException(`Artwork folder with ID ${id} not found`);
      }

      this.logger.log(
        `[ArtworkFoldersController] [ReqID: ${requestId}] - Artwork folder deleted successfully: ${id}`,
      );
      return { success: true };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        `[ArtworkFoldersController] [ReqID: ${requestId}] - Unexpected error: delete artwork folder`,
        {
          id,
          error: error.message,
          stack: error.stack,
        },
      );
      throw new InternalServerErrorException('Failed to delete artwork folder');
    }
  }

  @MessagePattern({ cmd: 'move_artwork_folder' })
  async moveArtworkFolder(
    @Body() input: MoveFolderInput,
  ): Promise<ArtworkFolderObject> {
    const requestId = uuidv4();
    this.logger.log(
      `[ArtworkFoldersController] [ReqID: ${requestId}] - Moving artwork folder`,
      {
        folderId: input?.folderId,
        newParentId: input?.newParentId,
      },
    );

    try {
      if (!input) {
        throw new BadRequestException('Move folder input is required');
      }

      if (!input.folderId || input.folderId.trim() === '') {
        throw new BadRequestException('Folder ID is required');
      }

      if (input.folderId.length < 10) {
        throw new BadRequestException('Invalid folder ID format');
      }

      if (input.newParentId && input.newParentId.length < 10) {
        throw new BadRequestException('Invalid new parent folder ID format');
      }

      if (input.folderId === input.newParentId) {
        throw new BadRequestException('Cannot move folder to itself');
      }

      const moved = await this.commandBus.execute(
        new MoveArtworkFolderCommand(input.folderId, input.newParentId || null),
      );

      if (!moved) {
        this.logger.warn(
          `[ArtworkFoldersController] [ReqID: ${requestId}] - Artwork folder not found for move: ${input.folderId}`,
        );
        throw new NotFoundException(
          `Artwork folder with ID ${input.folderId} not found`,
        );
      }

      this.logger.log(
        `[ArtworkFoldersController] [ReqID: ${requestId}] - Artwork folder moved successfully`,
        {
          folderId: input.folderId,
          newParentId: input.newParentId,
        },
      );

      return moved;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        `[ArtworkFoldersController] [ReqID: ${requestId}] - Unexpected error: move artwork folder`,
        {
          folderId: input?.folderId,
          newParentId: input?.newParentId,
          error: error.message,
          stack: error.stack,
        },
      );
      throw new InternalServerErrorException('Failed to move artwork folder');
    }
  }

  @MessagePattern({ cmd: 'create_default_root_folder' })
  async createDefaultRootFolder(
    @Param('sellerId') sellerId: string,
  ): Promise<ArtworkFolderObject> {
    const requestId = uuidv4();
    this.logger.log(
      `[ArtworkFoldersController] [ReqID: ${requestId}] - Creating default root folder for seller: ${sellerId}`,
    );

    try {
      if (!sellerId || sellerId.trim() === '') {
        throw new BadRequestException('Seller ID is required');
      }

      if (sellerId.length < 10) {
        throw new BadRequestException('Invalid seller ID format');
      }

      const folder = await this.commandBus.execute(
        new CreateDefaultRootFolderCommand(sellerId),
      );

      this.logger.log(
        `[ArtworkFoldersController] [ReqID: ${requestId}] - Default root folder created successfully`,
        {
          sellerId,
          folderId: folder.id,
        },
      );

      return folder;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        `[ArtworkFoldersController] [ReqID: ${requestId}] - Unexpected error: create default root folder`,
        {
          sellerId,
          error: error.message,
          stack: error.stack,
        },
      );
      throw new InternalServerErrorException(
        'Failed to create default root folder',
      );
    }
  }

  @MessagePattern({ cmd: 'reorder_folders' })
  async reorderFolders(
    @Body() body: { sellerId: string; folderIds: string[] },
  ): Promise<{ success: boolean; folders: ArtworkFolderObject[] }> {
    const requestId = uuidv4();
    this.logger.log(
      `[ArtworkFoldersController] [ReqID: ${requestId}] - Reordering folders`,
      {
        sellerId: body.sellerId,
        count: body.folderIds?.length,
      },
    );

    try {
      if (!body.sellerId || body.sellerId.trim() === '') {
        throw new BadRequestException('Seller ID is required');
      }

      if (
        !body.folderIds ||
        !Array.isArray(body.folderIds) ||
        body.folderIds.length === 0
      ) {
        throw new BadRequestException(
          'Folder IDs array is required and must not be empty',
        );
      }

      const result = await this.commandBus.execute(
        new ReorderFoldersCommand(body.sellerId, body.folderIds),
      );

      this.logger.log(
        `[ArtworkFoldersController] [ReqID: ${requestId}] - Folders reordered successfully`,
        {
          sellerId: body.sellerId,
          reorderedCount: result.folders.length,
        },
      );

      return result;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        `[ArtworkFoldersController] [ReqID: ${requestId}] - Unexpected error: reorder folders`,
        {
          sellerId: body.sellerId,
          error: error.message,
          stack: error.stack,
        },
      );
      throw new InternalServerErrorException('Failed to reorder folders');
    }
  }

  @MessagePattern({ cmd: 'toggle_folder_visibility' })
  async toggleFolderVisibility(
    @Param('id') id: string,
    @Body() body: { sellerId: string; isHidden: boolean },
  ): Promise<{ folder: ArtworkFolderObject }> {
    const requestId = uuidv4();
    this.logger.log(
      `[ArtworkFoldersController] [ReqID: ${requestId}] - Toggling folder visibility`,
      {
        folderId: id,
        sellerId: body.sellerId,
        isHidden: body.isHidden,
      },
    );

    try {
      if (!id || id.trim() === '') {
        throw new BadRequestException('Folder ID is required');
      }

      if (!body.sellerId || body.sellerId.trim() === '') {
        throw new BadRequestException('Seller ID is required');
      }

      if (typeof body.isHidden !== 'boolean') {
        throw new BadRequestException('isHidden must be a boolean value');
      }

      const result = await this.commandBus.execute(
        new ToggleFolderVisibilityCommand(id, body.isHidden, body.sellerId),
      );

      this.logger.log(
        `[ArtworkFoldersController] [ReqID: ${requestId}] - Folder visibility toggled successfully`,
        {
          folderId: id,
          isHidden: body.isHidden,
        },
      );

      return result;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        `[ArtworkFoldersController] [ReqID: ${requestId}] - Unexpected error: toggle folder visibility`,
        {
          folderId: id,
          sellerId: body.sellerId,
          error: error.message,
          stack: error.stack,
        },
      );
      throw new InternalServerErrorException(
        'Failed to toggle folder visibility',
      );
    }
  }
}

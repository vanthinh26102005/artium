import { Args, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import {
  BadRequestException,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';

import {
  ArtworkFolderObject,
  ArtworkObject,
  CreateArtworkFolderInput,
  UpdateArtworkFolderInput,
  MoveFolderInput,
  FindManyArtworkFolderInput,
} from '../../domain';

import {
  CreateArtworkFolderCommand,
  UpdateArtworkFolderCommand,
  DeleteArtworkFolderCommand,
  MoveArtworkFolderCommand,
  CreateDefaultRootFolderCommand,
  // queries
  GetArtworkFolderQuery,
  ListArtworkFoldersQuery,
  GetFolderTreeQuery,
  FindArtworksInFolderQuery,
  CountArtworksInFolderQuery,
} from '../../application';

@Resolver(() => ArtworkFolderObject)
export class ArtworkFolderResolver {
  private readonly logger = new Logger(ArtworkFolderResolver.name);

  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  // -------------------------
  // Queries
  // -------------------------
  /**
   * Retrieves a single artwork folder by its ID.
   * @param id The ID of the folder to retrieve.
   * @returns The artwork folder, or null if not found.
   */
  @Query(() => ArtworkFolderObject, { name: 'artworkFolder', nullable: true })
  async getArtworkFolder(@Args('id') id: string) {
    const reqId = randomUUID();
    this.logger.debug(`[getArtworkFolder] [req=${reqId}] start id=${id}`);

    try {
      if (!id) throw new BadRequestException('folder id is required');

      const folder = await this.queryBus.execute(new GetArtworkFolderQuery(id));
      if (!folder) {
        this.logger.warn(`[getArtworkFolder] [req=${reqId}] not found id=${id}`);
        return null;
      }

      this.logger.debug(`[getArtworkFolder] [req=${reqId}] ok id=${id}`);
      return folder;
    } catch (err) {
      this.logger.error(`[getArtworkFolder] [req=${reqId}] failed id=${id}`, err.stack || err);
      if (err instanceof NotFoundException) throw err;
      throw new InternalServerErrorException('Failed to get artwork folder');
    }
  }

  /**
   * Retrieves a list of artwork folders, with optional filtering.
   * @param options Options for filtering.
   * @returns A list of artwork folders.
   */
  @Query(() => [ArtworkFolderObject], { name: 'artworkFolders' })
  async listArtworkFolders(
    @Args('options', { nullable: true }) options?: FindManyArtworkFolderInput,
  ) {
    const reqId = randomUUID();
    this.logger.debug(`[listArtworkFolders] [req=${reqId}] start`, { options });

    try {
      const folders = await this.queryBus.execute(new ListArtworkFoldersQuery(options ?? {}));
      const count = Array.isArray(folders) ? folders.length : 0;
      this.logger.debug(`[listArtworkFolders] [req=${reqId}] returned=${count}`);
      return folders;
    } catch (err) {
      this.logger.error(`[listArtworkFolders] [req=${reqId}] failed`, err.stack || err);
      throw new InternalServerErrorException('Failed to list artwork folders');
    }
  }

  /**
   * Retrieves the folder hierarchy for a seller.
   * @param sellerId The ID of the seller.
   * @returns The root folders of the seller's folder tree.
   */
  @Query(() => [ArtworkFolderObject], { name: 'artworkFolderTree' })
  async getFolderTree(@Args('sellerId') sellerId: string) {
    const reqId = randomUUID();
    this.logger.debug(`[getFolderTree] [req=${reqId}] start sellerId=${sellerId}`);

    try {
      if (!sellerId) throw new BadRequestException('sellerId is required');

      const tree = await this.queryBus.execute(new GetFolderTreeQuery(sellerId));
      this.logger.debug(`[getFolderTree] [req=${reqId}] returned roots=${Array.isArray(tree) ? tree.length : 0}`);
      return tree;
    } catch (err) {
      this.logger.error(`[getFolderTree] [req=${reqId}] failed sellerId=${sellerId}`, err.stack || err);
      throw new InternalServerErrorException('Failed to get folder tree');
    }
  }

  /**
   * Retrieves the artworks within a specific folder.
   * @param folderId The ID of the folder.
   * @returns A list of artworks in the folder.
   */
  @Query(() => [ArtworkObject], { name: 'artworksInFolder' })
  async findArtworksInFolder(@Args('folderId') folderId: string) {
    const reqId = randomUUID();
    this.logger.debug(`[findArtworksInFolder] [req=${reqId}] start folderId=${folderId}`);

    try {
      if (!folderId) throw new BadRequestException('folderId is required');

      const list = await this.queryBus.execute(new FindArtworksInFolderQuery(folderId));
      this.logger.debug(`[findArtworksInFolder] [req=${reqId}] returned=${Array.isArray(list) ? list.length : 0}`);
      return list;
    } catch (err) {
      this.logger.error(`[findArtworksInFolder] [req=${reqId}] failed folderId=${folderId}`, err.stack || err);
      throw new InternalServerErrorException('Failed to find artworks in folder');
    }
  }

  /**
   * Counts the number of artworks within a specific folder.
   * @param folderId The ID of the folder.
   * @returns The number of artworks in the folder.
   */
  @Query(() => Int, { name: 'countArtworksInFolder' })
  async countArtworksInFolder(@Args('folderId') folderId: string) {
    const reqId = randomUUID();
    this.logger.debug(`[countArtworksInFolder] [req=${reqId}] start folderId=${folderId}`);

    try {
      if (!folderId) throw new BadRequestException('folderId is required');

      const count = await this.queryBus.execute(new CountArtworksInFolderQuery(folderId));
      this.logger.debug(`[countArtworksInFolder] [req=${reqId}] result=${count}`);
      return count;
    } catch (err) {
      this.logger.error(`[countArtworksInFolder] [req=${reqId}] failed folderId=${folderId}`, err.stack || err);
      throw new InternalServerErrorException('Failed to count artworks in folder');
    }
  }

  // -------------------------
  // Mutations
  // -------------------------
  /**
   * Creates a new artwork folder.
   * @param input The data for the new folder.
   * @returns The newly created folder.
   */
  @Mutation(() => ArtworkFolderObject)
  async createArtworkFolder(@Args('input') input: CreateArtworkFolderInput) {
    const reqId = randomUUID();
    this.logger.log(`[createArtworkFolder] [req=${reqId}] start`, { sellerId: input?.sellerId, name: input?.name });

    try {
      if (!input?.sellerId) throw new BadRequestException('sellerId is required');
      if (!input?.name) throw new BadRequestException('name is required');

      const created = await this.commandBus.execute(new CreateArtworkFolderCommand(input as any));
      this.logger.log(`[createArtworkFolder] [req=${reqId}] success id=${created?.id}`);
      return created;
    } catch (err) {
      this.logger.error(`[createArtworkFolder] [req=${reqId}] failed`, err.stack || err);
      throw new InternalServerErrorException('Failed to create artwork folder');
    }
  }

  /**
   * Updates an existing artwork folder.
   * @param id The ID of the folder to update.
   * @param input The data to update the folder with.
   * @returns The updated folder.
   */
  @Mutation(() => ArtworkFolderObject, { nullable: true })
  async updateArtworkFolder(
    @Args('id') id: string,
    @Args('input') input: UpdateArtworkFolderInput,
  ) {
    const reqId = randomUUID();
    this.logger.log(`[updateArtworkFolder] [req=${reqId}] start id=${id}`, { input });

    try {
      if (!id) throw new BadRequestException('id is required');

      const updated = await this.commandBus.execute(new UpdateArtworkFolderCommand(id, input as any));
      if (!updated) {
        this.logger.warn(`[updateArtworkFolder] [req=${reqId}] not found id=${id}`);
        throw new NotFoundException('Folder not found');
      }
      this.logger.log(`[updateArtworkFolder] [req=${reqId}] success id=${id}`);
      return updated;
    } catch (err) {
      this.logger.error(`[updateArtworkFolder] [req=${reqId}] failed id=${id}`, err.stack || err);
      if (err instanceof NotFoundException) throw err;
      throw new InternalServerErrorException('Failed to update artwork folder');
    }
  }

  /**
   * Deletes an artwork folder.
   * @param id The ID of the folder to delete.
   * @returns A boolean indicating whether the deletion was successful.
   */
  @Mutation(() => Boolean)
  async deleteArtworkFolder(@Args('id') id: string) {
    const reqId = randomUUID();
    this.logger.log(`[deleteArtworkFolder] [req=${reqId}] start id=${id}`);

    try {
      if (!id) throw new BadRequestException('id is required');

      const deleted = await this.commandBus.execute(new DeleteArtworkFolderCommand(id));
      this.logger.log(`[deleteArtworkFolder] [req=${reqId}] result=${!!deleted}`);
      return !!deleted;
    } catch (err) {
      this.logger.error(`[deleteArtworkFolder] [req=${reqId}] failed id=${id}`, err.stack || err);
      throw new InternalServerErrorException('Failed to delete artwork folder');
    }
  }

  /**
   * Moves an artwork folder to a new parent folder.
   * @param input The data for the move operation, including the folder ID and the new parent ID.
   * @returns The moved folder.
   */
  @Mutation(() => ArtworkFolderObject, { nullable: true })
  async moveArtworkFolder(@Args('input') input: MoveFolderInput) {
    const reqId = randomUUID();
    this.logger.log(`[moveArtworkFolder] [req=${reqId}] start`, { folderId: input?.folderId, newParentId: input?.newParentId });

    try {
      if (!input?.folderId) throw new BadRequestException('folderId is required');

      const moved = await this.commandBus.execute(new MoveArtworkFolderCommand(input.folderId, input.newParentId ?? null));
      if (!moved) {
        this.logger.warn(`[moveArtworkFolder] [req=${reqId}] not found folderId=${input.folderId}`);
        throw new NotFoundException('Folder not found');
      }
      this.logger.log(`[moveArtworkFolder] [req=${reqId}] success folderId=${input.folderId}`);
      return moved;
    } catch (err) {
      this.logger.error(`[moveArtworkFolder] [req=${reqId}] failed folderId=${input?.folderId}`, err.stack || err);
      if (err instanceof NotFoundException) throw err;
      throw new InternalServerErrorException('Failed to move artwork folder');
    }
  }

  /**
   * Creates a default root folder for a new seller.
   * @param sellerId The ID of the seller.
   * @returns The newly created root folder.
   */
  @Mutation(() => ArtworkFolderObject)
  async createDefaultRootFolder(@Args('sellerId') sellerId: string) {
    const reqId = randomUUID();
    this.logger.log(`[createDefaultRootFolder] [req=${reqId}] sellerId=${sellerId}`);

    try {
      if (!sellerId) throw new BadRequestException('sellerId is required');

      const folder = await this.commandBus.execute(new CreateDefaultRootFolderCommand(sellerId));
      this.logger.log(`[createDefaultRootFolder] [req=${reqId}] created id=${folder?.id}`);
      return folder;
    } catch (err) {
      this.logger.error(`[createDefaultRootFolder] [req=${reqId}] failed sellerId=${sellerId}`, err.stack || err);
      throw new InternalServerErrorException('Failed to create default root folder');
    }
  }
}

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
  ArtworkObject,
  CreateArtworkInput,
  UpdateArtworkInput,
  FindManyArtworkInput, 
} from '../../domain'; 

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
  CountArtworksByStatusQuery,
} from '../../application'; // <- adjust path
import { ArtworkImageInput } from '@app/common';

@Resolver(() => ArtworkObject)
export class ArtworksResolver {
  private readonly logger = new Logger(ArtworksResolver.name);

  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  // -------------------------
  // Queries
  // -------------------------
  
  /**
   * Retrieves a single artwork by its ID.
   * @param id The ID of the artwork to retrieve.
   * @returns The artwork, or null if not found.
   */
  @Query(() => ArtworkObject, { name: 'artwork', nullable: true })
  async getArtwork(@Args('id') id: string) {
    const reqId = randomUUID();
    this.logger.debug(`[getArtwork] [req=${reqId}] start id=${id}`);

    try {
      if (!id) throw new BadRequestException('Artwork id is required');

      const artwork = await this.queryBus.execute(new GetArtworkQuery(id));
      if (!artwork) {
        this.logger.warn(`[getArtwork] [req=${reqId}] not found id=${id}`);
        return null;
      }

      this.logger.debug(`[getArtwork] [req=${reqId}] success id=${id}`);
      return artwork;
    } catch (err) {
      this.logger.error(`[getArtwork] [req=${reqId}] failed id=${id}`, err.stack);
      throw new InternalServerErrorException('Failed to fetch artwork');
    }
  }

  /**
   * Retrieves a list of artworks, with optional filtering and pagination.
   * @param options Options for filtering and pagination.
   * @returns A list of artworks.
   */
  @Query(() => [ArtworkObject], { name: 'artworks' })
  async listArtworks(
    @Args('options', { nullable: true }) options?: FindManyArtworkInput,
  ) {
    const reqId = randomUUID();
    this.logger.debug(`[listArtworks] [req=${reqId}] start`, { options });

    try {
      const result = await this.queryBus.execute(new ListArtworksQuery(options ?? {}));
      this.logger.debug(`[listArtworks] [req=${reqId}] returned ${Array.isArray(result) ? result.length : 0}`);
      return result;
    } catch (err) {
      this.logger.error(`[listArtworks] [req=${reqId}] failed`, err.stack);
      throw new InternalServerErrorException('Failed to list artworks');
    }
  }

  @Query(() => [ArtworkObject], { name: 'searchArtworks' })
  async searchArtworks(
    @Args('sellerId') sellerId: string,
    @Args('q') q: string,
    @Args('skip', { type: () => Int, nullable: true }) skip?: number,
    @Args('take', { type: () => Int, nullable: true }) take?: number,
  ) {
    const reqId = randomUUID();
    this.logger.debug(`[searchArtworks] [req=${reqId}] seller=${sellerId} q="${q}" skip=${skip} take=${take}`);

    try {
      if (!q || q.trim().length === 0) throw new BadRequestException('Search query must not be empty');

      const result = await this.queryBus.execute(
        new SearchArtworksQuery(sellerId, q, { skip, take }),
      );

      this.logger.debug(`[searchArtworks] [req=${reqId}] found=${Array.isArray(result) ? result.length : 0}`);
      return result;
    } catch (err) {
      this.logger.error(`[searchArtworks] [req=${reqId}] failed`, err.stack);
      throw new InternalServerErrorException('Failed to search artworks');
    }
  }

  /**
   * Finds artworks by their associated tags.
   * @param sellerId The ID of the seller.
   * @param tagIds The IDs of the tags to search for.
   * @param match Whether to match any or all of the specified tags.
   * @param skip The number of items to skip for pagination.
   * @param take The number of items to take for pagination.
   * @returns A list of artworks that match the specified tags.
   */
  @Query(() => [ArtworkObject], { name: 'artworksByTags' })
  async artworksByTags(
    @Args('sellerId') sellerId: string,
    @Args('tagIds', { type: () => [String] }) tagIds: string[],
    @Args('match', { nullable: true }) match: 'any' | 'all' = 'any',
    @Args('skip', { type: () => Int, nullable: true }) skip?: number,
    @Args('take', { type: () => Int, nullable: true }) take?: number,
  ) {
    const reqId = randomUUID();
    this.logger.debug(`[artworksByTags] [req=${reqId}] seller=${sellerId} tagCount=${tagIds?.length} match=${match}`);

    try {
      if (!sellerId) throw new BadRequestException('sellerId is required');
      if (!tagIds || tagIds.length === 0) return [];

      const result = await this.queryBus.execute(
        new FindArtworksByTagsQuery(sellerId, tagIds, { match }, { skip, take }),
      );

      this.logger.debug(`[artworksByTags] [req=${reqId}] returned=${result.length}`);
      return result;
    } catch (err) {
      this.logger.error(`[artworksByTags] [req=${reqId}] failed`, err.stack);
      throw new InternalServerErrorException('Failed to fetch artworks by tags');
    }
  }

  /**
   * Counts artworks by their status for a given seller.
   * @param sellerId The ID of the seller.
   * @returns A JSON string representing the counts of artworks for each status.
   */
  @Query(() => String, { name: 'artworkCountsByStatus' })
  // If you prefer object return, replace return type with proper GraphQL type
  async countByStatus(@Args('sellerId') sellerId: string) {
    const reqId = randomUUID();
    this.logger.debug(`[countByStatus] [req=${reqId}] seller=${sellerId}`);

    try {
      const counts = await this.queryBus.execute(new CountArtworksByStatusQuery(sellerId));
      this.logger.debug(`[countByStatus] [req=${reqId}]`, counts);
      // return as JSON-string if GraphQL type is String; change as needed
      return JSON.stringify(counts);
    } catch (err) {
      this.logger.error(`[countByStatus] [req=${reqId}] failed`, err.stack);
      throw new InternalServerErrorException('Failed to count artworks by status');
    }
  }

  // -------------------------
  // Mutations
  // -------------------------

  /**
   * Creates a new artwork.
   * @param input The data for the new artwork.
   * @returns The newly created artwork.
   */
  @Mutation(() => ArtworkObject)
  async createArtwork(@Args('input') input: CreateArtworkInput) {
    const reqId = randomUUID();
    this.logger.log(`[createArtwork] [req=${reqId}] start`, { title: input?.title, sellerId: input?.sellerId });

    try {
      if (!input?.sellerId) throw new BadRequestException('sellerId is required');
      if (!input?.title) throw new BadRequestException('title is required');

      const created = await this.commandBus.execute(new CreateArtworkCommand(input as any));

      this.logger.log(`[createArtwork] [req=${reqId}] success id=${created.id}`);
      return created;
    } catch (err) {
      this.logger.error(`[createArtwork] [req=${reqId}] failed`, err.stack);
      throw new InternalServerErrorException('Failed to create artwork');
    }
  }

  /**
   * Updates an existing artwork.
   * @param id The ID of the artwork to update.
   * @param input The data to update the artwork with.
   * @returns The updated artwork.
   */
  @Mutation(() => ArtworkObject, { nullable: true })
  async updateArtwork(@Args('id') id: string, @Args('input') input: UpdateArtworkInput) {
    const reqId = randomUUID();
    this.logger.log(`[updateArtwork] [req=${reqId}] id=${id}`, { input });

    try {
      if (!id) throw new BadRequestException('id is required');

      const updated = await this.commandBus.execute(new UpdateArtworkCommand(id, input as any));
      if (!updated) {
        this.logger.warn(`[updateArtwork] [req=${reqId}] not found id=${id}`);
        throw new NotFoundException('Artwork not found');
      }

      this.logger.log(`[updateArtwork] [req=${reqId}] success id=${id}`);
      return updated;
    } catch (err) {
      this.logger.error(`[updateArtwork] [req=${reqId}] failed id=${id}`, err.stack);
      if (err instanceof NotFoundException) throw err;
      throw new InternalServerErrorException('Failed to update artwork');
    }
  }

  /**
   * Deletes an artwork.
   * @param id The ID of the artwork to delete.
   * @returns A boolean indicating whether the deletion was successful.
   */
  @Mutation(() => Boolean)
  async deleteArtwork(@Args('id') id: string) {
    const reqId = randomUUID();
    this.logger.log(`[deleteArtwork] [req=${reqId}] id=${id}`);

    try {
      if (!id) throw new BadRequestException('id is required');

      const deleted = await this.commandBus.execute(new DeleteArtworkCommand(id));
      this.logger.log(`[deleteArtwork] [req=${reqId}] result=${deleted}`);
      return !!deleted;
    } catch (err) {
      this.logger.error(`[deleteArtwork] [req=${reqId}] failed id=${id}`, err.stack);
      throw new InternalServerErrorException('Failed to delete artwork');
    }
  }

  /**
   * Marks an artwork as sold.
   * @param id The ID of the artwork to mark as sold.
   * @param quantity The number of items sold.
   * @returns The updated artwork.
   */
  @Mutation(() => ArtworkObject, { nullable: true })
  async markArtworkAsSold(
    @Args('id') id: string,
    @Args('quantity', { type: () => Int, nullable: true }) quantity = 1,
  ) {
    const reqId = randomUUID();
    this.logger.log(`[markArtworkAsSold] [req=${reqId}] id=${id} qty=${quantity}`);

    try {
      if (!id) throw new BadRequestException('id is required');

      const updated = await this.commandBus.execute(new MarkArtworkAsSoldCommand(id, quantity));
      if (!updated) {
        this.logger.warn(`[markArtworkAsSold] [req=${reqId}] not found id=${id}`);
        throw new NotFoundException('Artwork not found');
      }

      this.logger.log(`[markArtworkAsSold] [req=${reqId}] success id=${id}`);
      return updated;
    } catch (err) {
      this.logger.error(`[markArtworkAsSold] [req=${reqId}] failed id=${id}`, err.stack);
      if (err instanceof NotFoundException) throw err;
      throw new InternalServerErrorException('Failed to mark artwork as sold');
    }
  }

  /**
   * Adds images to an artwork.
   * @param id The ID of the artwork to add images to.
   * @param images The images to add.
   * @returns The updated artwork.
   */
  @Mutation(() => ArtworkObject, { nullable: true })
  async addImagesToArtwork(
    @Args('id') id: string,
    @Args('images', { type: () => [ArtworkImageInput] }) images: ArtworkImageInput[],
  ) {
    const reqId = randomUUID();
    this.logger.log(`[addImagesToArtwork] [req=${reqId}] id=${id} images=${images.length}`);

    try {
      if (!id) throw new BadRequestException('id is required');
      if (!images || images.length === 0) throw new BadRequestException('images are required');

      const updated = await this.commandBus.execute(new AddImagesToArtworkCommand(id, images));
      if (!updated) {
        this.logger.warn(`[addImagesToArtwork] [req=${reqId}] not found id=${id}`);
        throw new NotFoundException('Artwork not found');
      }

      this.logger.log(`[addImagesToArtwork] [req=${reqId}] success id=${id}`);
      return updated;
    } catch (err) {
      this.logger.error(`[addImagesToArtwork] [req=${reqId}] failed id=${id}`, err.stack);
      if (err instanceof NotFoundException) throw err;
      throw new InternalServerErrorException('Failed to add images to artwork');
    }
  }

  /**
   * Removes images from an artwork.
   * @param id The ID of the artwork to remove images from.
   * @param imageIds The IDs of the images to remove.
   * @returns The updated artwork.
   */
  @Mutation(() => ArtworkObject, { nullable: true })
  async removeImagesFromArtwork(
    @Args('id') id: string,
    @Args('imageIds', { type: () => [String] }) imageIds: string[],
  ) {
    const reqId = randomUUID();
    this.logger.log(`[removeImagesFromArtwork] [req=${reqId}] id=${id} imageIds=${imageIds.length}`);

    try {
      if (!id) throw new BadRequestException('id is required');
      if (!imageIds || imageIds.length === 0) throw new BadRequestException('imageIds are required');

      const updated = await this.commandBus.execute(new RemoveImagesFromArtworkCommand(id, imageIds));
      if (!updated) {
        this.logger.warn(`[removeImagesFromArtwork] [req=${reqId}] not found id=${id}`);
        throw new NotFoundException('Artwork not found');
      }

      this.logger.log(`[removeImagesFromArtwork] [req=${reqId}] success id=${id}`);
      return updated;
    } catch (err) {
      this.logger.error(`[removeImagesFromArtwork] [req=${reqId}] failed id=${id}`, err.stack);
      if (err instanceof NotFoundException) throw err;
      throw new InternalServerErrorException('Failed to remove images from artwork');
    }
  }

  /**
   * Updates the images of an artwork.
   * @param id The ID of the artwork to update.
   * @param images The new list of images for the artwork.
   * @returns The updated artwork.
   */
  @Mutation(() => ArtworkObject, { nullable: true })
  async updateArtworkImages(
    @Args('id') id: string,
    @Args('images', { type: () => [ArtworkImageInput] }) images: ArtworkImageInput[],
  ) {
    const reqId = randomUUID();
    this.logger.log(`[updateArtworkImages] [req=${reqId}] id=${id} images=${images.length}`);

    try {
      if (!id) throw new BadRequestException('id is required');
      if (!images || images.length === 0) throw new BadRequestException('images are required');

      const updated = await this.commandBus.execute(new UpdateArtworkImagesCommand(id, images));
      if (!updated) {
        this.logger.warn(`[updateArtworkImages] [req=${reqId}] not found id=${id}`);
        throw new NotFoundException('Artwork not found');
      }

      this.logger.log(`[updateArtworkImages] [req=${reqId}] success id=${id}`);
      return updated;
    } catch (err) {
      this.logger.error(`[updateArtworkImages] [req=${reqId}] failed id=${id}`, err.stack);
      if (err instanceof NotFoundException) throw err;
      throw new InternalServerErrorException('Failed to update artwork images');
    }
  }
}

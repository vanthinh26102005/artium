import {
  Controller,
  Logger,
  BadRequestException,
  NotFoundException,
  InternalServerErrorException,
  HttpException,
} from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { v4 as uuidv4 } from 'uuid';
import {
  CreateArtworkCommand,
  UpdateArtworkCommand,
  DeleteArtworkCommand,
  GetArtworkQuery,
  ListArtworksQuery,
} from '../../application';
import { GetArtworksQueryDto, UserPayload } from '@app/common';
import { CreateArtworkInput } from '../../domain/dtos/artworks/create-artwork.input';
import { UpdateArtworkInput } from '../../domain/dtos/artworks/update-artwork.input';

@Controller()
export class ArtworkMicroserviceController {
  private readonly logger = new Logger(ArtworkMicroserviceController.name);

  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @MessagePattern({ cmd: 'get_artworks' })
  async getArtworks(@Payload() query: GetArtworksQueryDto) {
    const requestId = uuidv4();
    this.logger.log(
      `[ArtworkMicroserviceController] [ReqID: ${requestId}] - Getting artworks`,
      {
        sellerId: query?.sellerId || 'all',
        status: query?.status || 'all',
        minPrice: query?.minPrice,
        maxPrice: query?.maxPrice,
        skip: query?.skip || 0,
        take: query?.take || 20,
      },
    );

    try {
      if (query?.minPrice !== undefined && query.minPrice < 0) {
        throw new BadRequestException('Minimum price cannot be negative');
      }

      if (query?.maxPrice !== undefined && query.maxPrice < 0) {
        throw new BadRequestException('Maximum price cannot be negative');
      }

      if (
        query?.minPrice !== undefined &&
        query?.maxPrice !== undefined &&
        query.minPrice > query.maxPrice
      ) {
        throw new BadRequestException(
          'Minimum price cannot be greater than maximum price',
        );
      }

      if (query?.skip !== undefined && query.skip < 0) {
        throw new BadRequestException('Skip value cannot be negative');
      }

      if (query?.take !== undefined && query.take < 1) {
        throw new BadRequestException('Take value must be at least 1');
      }

      if (query?.take !== undefined && query.take > 100) {
        throw new BadRequestException('Take value cannot exceed 100');
      }

      const result = await this.queryBus.execute(new ListArtworksQuery(query));

      this.logger.log(
        `[ArtworkMicroserviceController] [ReqID: ${requestId}] - Artworks retrieved successfully`,
        {
          count: result?.length || 0,
        },
      );
      return result;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        `[ArtworkMicroserviceController] [ReqID: ${requestId}] - Unexpected error getting artworks`,
        {
          error: error.message,
          stack: error.stack,
        },
      );
      throw new InternalServerErrorException(
        'Failed to retrieve artworks. Please try again later.',
      );
    }
  }

  @MessagePattern({ cmd: 'get_artwork_by_id' })
  async getArtworkById(@Payload() data: { id: string }) {
    const requestId = uuidv4();
    this.logger.log(
      `[ArtworkMicroserviceController] [ReqID: ${requestId}] - Getting artwork by ID`,
      {
        artworkId: data?.id || '[no ID]',
      },
    );

    try {
      if (!data || !data.id || data.id.trim() === '') {
        throw new BadRequestException('Artwork ID is required');
      }

      if (data.id.length < 10) {
        throw new BadRequestException('Invalid artwork ID format');
      }

      const result = await this.queryBus.execute(new GetArtworkQuery(data.id));

      if (!result) {
        this.logger.warn(
          `[ArtworkMicroserviceController] [ReqID: ${requestId}] - Artwork not found`,
          {
            artworkId: data.id,
          },
        );
        throw new NotFoundException(`Artwork with ID ${data.id} not found`);
      }

      this.logger.log(
        `[ArtworkMicroserviceController] [ReqID: ${requestId}] - Artwork retrieved successfully`,
        {
          artworkId: data.id,
        },
      );
      return result;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        `[ArtworkMicroserviceController] [ReqID: ${requestId}] - Unexpected error getting artwork by ID`,
        {
          artworkId: data?.id,
          error: error.message,
          stack: error.stack,
        },
      );
      throw new InternalServerErrorException(
        'Failed to retrieve artwork. Please try again later.',
      );
    }
  }

  @MessagePattern({ cmd: 'create_artwork' })
  async createArtwork(@Payload() data: CreateArtworkInput & { user?: UserPayload }) {
    const requestId = uuidv4();
    const userId = data?.user?.id;
    this.logger.log(
      `[ArtworkMicroserviceController] [ReqID: ${requestId}] - Creating artwork`,
      {
        title: data?.title || '[no title]',
        sellerId: data?.sellerId || '[no seller]',
        userId: userId || 'N/A',
      },
    );

    try {
      if (!data) {
        throw new BadRequestException('Artwork data is required');
      }

      if (!data.title || data.title.trim() === '') {
        throw new BadRequestException('Title is required');
      }

      if (data.title.length > 200) {
        throw new BadRequestException('Title cannot exceed 200 characters');
      }

      if (!data.sellerId || data.sellerId.trim() === '') {
        throw new BadRequestException('Seller ID is required');
      }

      if (data.price) {
        const priceNum = parseFloat(data.price);
        if (isNaN(priceNum) || priceNum <= 0) {
          throw new BadRequestException('Price must be greater than 0');
        }

        if (priceNum > 1000000000) {
          throw new BadRequestException('Price cannot exceed 1,000,000,000');
        }
      }

      if (data.description && data.description.length > 5000) {
        throw new BadRequestException(
          'Description cannot exceed 5000 characters',
        );
      }

      const result = await this.commandBus.execute(
        new CreateArtworkCommand(data),
      );

      this.logger.log(
        `[ArtworkMicroserviceController] [ReqID: ${requestId}] - Artwork created successfully`,
        {
          artworkId: result?.id || '[no ID]',
          title: data.title,
        },
      );
      return result;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        `[ArtworkMicroserviceController] [ReqID: ${requestId}] - Unexpected error creating artwork`,
        {
          title: data?.title,
          error: error.message,
          stack: error.stack,
        },
      );
      throw new InternalServerErrorException(
        'Failed to create artwork. Please try again later.',
      );
    }
  }

  @MessagePattern({ cmd: 'update_artwork' })
  async updateArtwork(
    @Payload() data: { id: string } & UpdateArtworkInput & { user?: UserPayload },
  ) {
    const requestId = uuidv4();
    const userId = data?.user?.id;
    this.logger.log(
      `[ArtworkMicroserviceController] [ReqID: ${requestId}] - Updating artwork`,
      {
        artworkId: data?.id || '[no ID]',
        userId: userId || 'N/A',
      },
    );

    try {
      if (!data || !data.id || data.id.trim() === '') {
        throw new BadRequestException('Artwork ID is required');
      }

      if (data.id.length < 10) {
        throw new BadRequestException('Invalid artwork ID format');
      }

      if (data.title !== undefined) {
        if (typeof data.title !== 'string' || data.title.trim() === '') {
          throw new BadRequestException('Title cannot be empty');
        }

        if (data.title.length > 200) {
          throw new BadRequestException('Title cannot exceed 200 characters');
        }
      }

      if (data.price !== undefined) {
        if (typeof data.price !== 'string' || data.price.trim() === '') {
          throw new BadRequestException('Price must be a valid string');
        }

        const priceNum = parseFloat(data.price);
        if (isNaN(priceNum) || priceNum <= 0) {
          throw new BadRequestException('Price must be greater than 0');
        }

        if (priceNum > 1000000000) {
          throw new BadRequestException('Price cannot exceed 1,000,000,000');
        }
      }

      if (data.description !== undefined && data.description.length > 5000) {
        throw new BadRequestException(
          'Description cannot exceed 5000 characters',
        );
      }

      const { id, user, ...updateData } = data;

      if (Object.keys(updateData).length === 0) {
        throw new BadRequestException(
          'At least one field must be provided for update',
        );
      }

      const result = await this.commandBus.execute(
        new UpdateArtworkCommand(id, updateData),
      );

      this.logger.log(
        `[ArtworkMicroserviceController] [ReqID: ${requestId}] - Artwork updated successfully`,
        {
          artworkId: id,
        },
      );
      return result;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        `[ArtworkMicroserviceController] [ReqID: ${requestId}] - Unexpected error updating artwork`,
        {
          artworkId: data?.id,
          error: error.message,
          stack: error.stack,
        },
      );
      throw new InternalServerErrorException(
        'Failed to update artwork. Please try again later.',
      );
    }
  }

  @MessagePattern({ cmd: 'delete_artwork' })
  async deleteArtwork(@Payload() data: { id: string; user?: UserPayload }) {
    const requestId = uuidv4();
    const userId = data?.user?.id;
    this.logger.log(
      `[ArtworkMicroserviceController] [ReqID: ${requestId}] - Deleting artwork`,
      {
        artworkId: data?.id || '[no ID]',
        userId: userId || 'N/A',
      },
    );

    try {
      if (!data || !data.id || data.id.trim() === '') {
        throw new BadRequestException('Artwork ID is required');
      }

      if (data.id.length < 10) {
        throw new BadRequestException('Invalid artwork ID format');
      }

      const result = await this.commandBus.execute(
        new DeleteArtworkCommand(data.id),
      );

      this.logger.log(
        `[ArtworkMicroserviceController] [ReqID: ${requestId}] - Artwork deleted successfully`,
        {
          artworkId: data.id,
        },
      );
      return result;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        `[ArtworkMicroserviceController] [ReqID: ${requestId}] - Unexpected error deleting artwork`,
        {
          artworkId: data?.id,
          error: error.message,
          stack: error.stack,
        },
      );
      throw new InternalServerErrorException(
        'Failed to delete artwork. Please try again later.',
      );
    }
  }
}

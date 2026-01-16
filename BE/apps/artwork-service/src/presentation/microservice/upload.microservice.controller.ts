import { ArtworkImageInput } from '@app/common';
import {
  BadRequestException,
  Body,
  Controller,
  Logger,
  UploadedFile,
  UploadedFiles,
} from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { ApiTags } from '@nestjs/swagger';
import { GcsStorageService } from 'apps/artwork-service/src/domain';
import { v4 as uuidv4 } from 'uuid';

class UploadArtworkImageDto {
  sellerId: string;
  artworkId: string;
  altText?: string;
  isPrimary?: boolean;
  order?: number;
}

class UploadAvatarDto {
  userId: string;
}

@ApiTags('upload')
@Controller('upload')
export class UploadMicroserviceController {
  private readonly logger = new Logger(UploadMicroserviceController.name);

  constructor(private readonly gcsStorage: GcsStorageService) {}

  @MessagePattern({ cmd: 'upload_artwork_image' })
  async uploadArtworkImage(
    @UploadedFile() file: Express.Multer.File,
    @Body() dto: UploadArtworkImageDto,
  ): Promise<ArtworkImageInput> {
    const requestId = uuidv4();
    this.logger.log(`[${requestId}] Uploading artwork image`, {
      sellerId: dto.sellerId,
      artworkId: dto.artworkId,
    });

    if (!file) {
      throw new BadRequestException('No file provided');
    }

    if (!dto.sellerId || !dto.artworkId) {
      throw new BadRequestException('sellerId and artworkId are required');
    }

    try {
      const uploadResult = await this.gcsStorage.uploadFile(file, {
        folder: `artworks/${dto.sellerId}/${dto.artworkId}`,
        fileName: `${uuidv4()}.webp`,
        makePublic: true,
        metadata: {
          sellerId: dto.sellerId,
          artworkId: dto.artworkId,
          uploadedBy: 'artwork-service',
        },
      });

      const result: ArtworkImageInput = {
        publicId: uploadResult.publicId,
        url: uploadResult.url,
        secureUrl: uploadResult.secureUrl,
        bucket: uploadResult.bucket,
        altText: dto.altText,
        order: dto.order,
        isPrimary: dto.isPrimary,
      };

      this.logger.log(`[${requestId}] Artwork image uploaded successfully`, {
        path: uploadResult.path,
      });

      return result;
    } catch (error) {
      this.logger.error(`[${requestId}] Failed to upload artwork image`, error);
      throw error;
    }
  }

  @MessagePattern({ cmd: 'upload_artwork_images' })
  async uploadArtworkImages(
    @UploadedFiles() files: Express.Multer.File[],
    @Body() dto: UploadArtworkImageDto,
  ): Promise<ArtworkImageInput[]> {
    const requestId = uuidv4();
    this.logger.log(
      `[${requestId}] Uploading ${files?.length || 0} artwork images`,
      {
        sellerId: dto.sellerId,
        artworkId: dto.artworkId,
      },
    );

    if (!files || files.length === 0) {
      throw new BadRequestException('No files provided');
    }

    if (!dto.sellerId || !dto.artworkId) {
      throw new BadRequestException('sellerId and artworkId are required');
    }

    try {
      const results = await Promise.all(
        files.map(async (file, index) => {
          const uploadResult = await this.gcsStorage.uploadFile(file, {
            folder: `artworks/${dto.sellerId}/${dto.artworkId}`,
            fileName: `${uuidv4()}.webp`,
            makePublic: true,
            metadata: {
              sellerId: dto.sellerId,
              artworkId: dto.artworkId,
              uploadedBy: 'artwork-service',
            },
          });

          return {
            publicId: uploadResult.publicId,
            url: uploadResult.url,
            secureUrl: uploadResult.secureUrl,
            bucket: uploadResult.bucket,
            order: index,
            isPrimary: index === 0,
          };
        }),
      );

      this.logger.log(
        `[${requestId}] ${results.length} artwork images uploaded successfully`,
      );
      return results;
    } catch (error) {
      this.logger.error(
        `[${requestId}] Failed to upload artwork images`,
        error,
      );
      throw error;
    }
  }

  @MessagePattern({ cmd: 'upload_avatar' })
  async uploadAvatar(
    @UploadedFile() file: Express.Multer.File,
    @Body() dto: UploadAvatarDto,
  ): Promise<{ url: string; secureUrl: string }> {
    const requestId = uuidv4();
    this.logger.log(`[${requestId}] Uploading avatar for user: ${dto.userId}`);

    if (!file) {
      throw new BadRequestException('No file provided');
    }

    if (!dto.userId) {
      throw new BadRequestException('userId is required');
    }

    try {
      const uploadResult = await this.gcsStorage.uploadFile(file, {
        folder: `avatars`,
        fileName: `${dto.userId}.webp`,
        makePublic: true,
        metadata: {
          userId: dto.userId,
          type: 'avatar',
          uploadedBy: 'artwork-service',
        },
      });

      this.logger.log(`[${requestId}] Avatar uploaded successfully`, {
        path: uploadResult.path,
      });

      return {
        url: uploadResult.url,
        secureUrl: uploadResult.secureUrl,
      };
    } catch (error) {
      this.logger.error(`[${requestId}] Failed to upload avatar`, error);
      throw error;
    }
  }
}

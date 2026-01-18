import { ArtworkImageInput } from '@app/common';
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { GcsStorageService } from 'apps/artwork-service/src/domain';
import { v4 as uuidv4 } from 'uuid';

interface UploadArtworkImageDto {
  sellerId: string;
  artworkId: string;
  altText?: string;
  isPrimary?: boolean;
  order?: number;
  file: Express.Multer.File;
}

interface UploadArtworkImagesDto {
  sellerId: string;
  artworkId: string;
  files: Express.Multer.File[];
}

interface UploadAvatarDto {
  userId: string;
  file: Express.Multer.File;
}

@Controller()
export class UploadMicroserviceController {
  constructor(private readonly gcsStorage: GcsStorageService) {}

  @MessagePattern({ cmd: 'upload_artwork_image' })
  async uploadArtworkImage(
    @Payload() dto: UploadArtworkImageDto,
  ): Promise<ArtworkImageInput> {
    const uploadResult = await this.gcsStorage.uploadFile(dto.file, {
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
      altText: dto.altText,
      order: dto.order,
      isPrimary: dto.isPrimary,
    };
  }

  @MessagePattern({ cmd: 'upload_artwork_images' })
  async uploadArtworkImages(
    @Payload() dto: UploadArtworkImagesDto,
  ): Promise<ArtworkImageInput[]> {
    const results = await Promise.all(
      dto.files.map(async (file, index) => {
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

    return results;
  }

  @MessagePattern({ cmd: 'upload_avatar' })
  async uploadAvatar(
    @Payload() dto: UploadAvatarDto,
  ): Promise<{ url: string; secureUrl: string }> {
    const uploadResult = await this.gcsStorage.uploadFile(dto.file, {
      folder: `avatars`,
      fileName: `${dto.userId}.webp`,
      makePublic: true,
      metadata: {
        userId: dto.userId,
        type: 'avatar',
        uploadedBy: 'artwork-service',
      },
    });

    return {
      url: uploadResult.url,
      secureUrl: uploadResult.secureUrl,
    };
  }
}

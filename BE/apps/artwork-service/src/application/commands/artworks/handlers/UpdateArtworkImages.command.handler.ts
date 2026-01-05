// import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
// import { Inject, Logger, NotFoundException } from '@nestjs/common';
// import { CloudinaryService } from '@app/common';
// import { IArtworkRepository } from 'apps/artwork-service/src/domain';
// import { UpdateArtworkImagesCommand } from '../UpdateArtworkImages.command';

// @CommandHandler(UpdateArtworkImagesCommand)
// export class UpdateArtworkImagesHandler implements ICommandHandler<UpdateArtworkImagesCommand> {
//   private readonly logger = new Logger(UpdateArtworkImagesHandler.name);

//   constructor(
//     @Inject(IArtworkRepository) private readonly repo: IArtworkRepository,
//     private readonly cloudinaryService: CloudinaryService,
//   ) {}

//   async execute(command: UpdateArtworkImagesCommand) {
//     const reqId = `updateImages:${Date.now()}`;
//     this.logger.log(`[${reqId}] updating images for artwork ${command.artworkId}`);

//     try {
//       // Get existing artwork
//       const existingArtwork = await this.repo.findById(command.artworkId);
//       if (!existingArtwork) {
//         this.logger.warn(`[${reqId}] artwork not found id=${command.artworkId}`);
//         throw new NotFoundException(`Artwork ${command.artworkId} not found`);
//       }

//       const currentImages = existingArtwork.images || [];

//       // Find images that are no longer in the update (to be deleted from Cloudinary)
//       const newImageIds = command.images.map(img => img.id);
//       const imagesToDelete = currentImages.filter(img => !newImageIds.includes(img.id));

//       // Delete removed images from Cloudinary
//       if (imagesToDelete.length > 0) {
//         const publicIdsToDelete = imagesToDelete.map(img => img.publicId);
//         const deleteResult = await this.cloudinaryService.deleteMultipleImages(publicIdsToDelete);
        
//         this.logger.log(`[${reqId}] deleted ${deleteResult.success.length} images from Cloudinary, ${deleteResult.failed.length} failed`);
//       }

//       // Process new and updated images
//       const updatedImages = command.images.map((imageInput) =>
//         this.cloudinaryService.createArtworkImageFromInput(imageInput, currentImages)
//       );

//       // Update artwork with new image set
//       const updated = await this.repo.update(command.artworkId, { images: updatedImages });

//       this.logger.log(`[${reqId}] updated images for artwork ${command.artworkId}, now has ${updatedImages.length} images`);
//       return updated;
//     } catch (err) {
//       this.logger.error(`[${reqId}] update images failed`, err.stack || err);
//       throw err;
//     }
//   }
// }

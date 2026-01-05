// import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
// import { Inject, Logger, NotFoundException } from '@nestjs/common';
// import { CloudinaryService } from '@app/common';
// import { IArtworkRepository } from 'apps/artwork-service/src/domain';
// import { AddImagesToArtworkCommand } from '../AddImagesToArtwork.command';

// @CommandHandler(AddImagesToArtworkCommand)
// export class AddImagesToArtworkHandler implements ICommandHandler<AddImagesToArtworkCommand> {
//   private readonly logger = new Logger(AddImagesToArtworkHandler.name);

//   constructor(
//     @Inject(IArtworkRepository) private readonly repo: IArtworkRepository,
//     private readonly cloudinaryService: CloudinaryService,
//   ) {}

//   async execute(command: AddImagesToArtworkCommand) {
//     const reqId = `addImages:${Date.now()}`;
//     this.logger.log(`[${reqId}] adding images to artwork ${command.artworkId}`);

//     try {
//       // Get existing artwork
//       const existingArtwork = await this.repo.findById(command.artworkId);
//       if (!existingArtwork) {
//         this.logger.warn(`[${reqId}] artwork not found id=${command.artworkId}`);
//         throw new NotFoundException(`Artwork ${command.artworkId} not found`);
//       }

//       // Process new images
//       const currentImages = existingArtwork.images || [];
//       const newImages = command.images.map((imageInput, index) =>
//         this.cloudinaryService.createArtworkImageFromInput(imageInput, currentImages)
//       );

//       // Update artwork with combined images
//       const updatedImages = [...currentImages, ...newImages];
//       const updated = await this.repo.update(command.artworkId, { images: updatedImages });

//       this.logger.log(`[${reqId}] added ${newImages.length} images to artwork ${command.artworkId}`);
//       return updated;
//     } catch (err) {
//       this.logger.error(`[${reqId}] add images failed`, err.stack || err);
//       throw err;
//     }
//   }
// }

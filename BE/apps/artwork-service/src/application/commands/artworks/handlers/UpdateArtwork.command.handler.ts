// import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
// import { Inject, Logger, NotFoundException } from '@nestjs/common';
// import { CloudinaryService } from '@app/common';
// import { UpdateArtworkCommand } from '../UpdateArtwork.command';
// import { IArtworkRepository } from 'apps/artwork-service/src/domain';

// @CommandHandler(UpdateArtworkCommand)
// export class UpdateArtworkHandler implements ICommandHandler<UpdateArtworkCommand> {
//   private readonly logger = new Logger(UpdateArtworkHandler.name);

//   constructor(
//     @Inject(IArtworkRepository) private readonly repo: IArtworkRepository,
//     private readonly cloudinaryService: CloudinaryService,
//   ) {}

//   async execute(command: UpdateArtworkCommand) {
//     const reqId = `update:${Date.now()}`;
//     this.logger.log(`[${reqId}] executing update-artwork id=${command.id}`);

//     try {
//       // Get existing artwork first to handle image updates
//       const existingArtwork = await this.repo.findById(command.id);
//       if (!existingArtwork) {
//         this.logger.warn(`[${reqId}] artwork not found id=${command.id}`);
//         throw new NotFoundException(`Artwork ${command.id} not found`);
//       }

//       // Process images if provided
//       let processedImages = existingArtwork.images || [];
//       if (command.input.images) {
//         this.logger.log(`[${reqId}] processing ${command.input.images.length} images`);
//         processedImages = command.input.images.map((imageInput) => 
//           this.cloudinaryService.createArtworkImageFromInput(imageInput, existingArtwork.images)
//         );
//       }

//       // Update artwork with processed images
//       const artworkData = {
//         ...command.input,
//         images: processedImages,
//       };

//       const updated = await this.repo.update(command.id, artworkData);
//       this.logger.log(`[${reqId}] updated artwork id=${command.id} with ${updated.images?.length || 0} images`);
//       return updated;
//     } catch (err) {
//       this.logger.error(`[${reqId}] update failed`, err.stack || err);
//       throw err;
//     }
//   }
// }

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { IArtworkRepository } from 'apps/artwork-service/src/domain';
import { CreateArtworkCommand } from '../CreateArtwork.command';


@CommandHandler(CreateArtworkCommand)
export class CreateArtworkHandler implements ICommandHandler<CreateArtworkCommand> {
  private readonly logger = new Logger(CreateArtworkHandler.name);

  constructor(
    @Inject(IArtworkRepository) private readonly repo: IArtworkRepository,
  ) { }

  async execute(command: CreateArtworkCommand) {
    const reqId = `create:${Date.now()}`;
    this.logger.log(`[${reqId}] executing create-artwork`, { title: command.input.title });

    try {
      // Process images if provided
      let processedImages = undefined;
      // if (command.input.images && command.input.images.length > 0) {
      //   this.logger.log(`[${reqId}] processing ${command.input.images.length} images`);
      //   processedImages = command.input.images.map((imageInput, index) => 
      //     this.cloudinaryService.createArtworkImageFromInput(imageInput)
      //   );
      // }

      // Create artwork with processed images
      const artworkData = {
        ...command.input,
        images: processedImages,
        viewCount: 0,
        likeCount: 0,
        commentCount: 0,
        moodboardCount: 0,
      };

      const created = await this.repo.create(artworkData);
      this.logger.log(`[${reqId}] created artwork id=${created.id} with ${created.images?.length || 0} images`);
      return created;
    } catch (err) {
      this.logger.error(`[${reqId}] create failed`, err.stack || err);
      throw err;
    }
  }
}

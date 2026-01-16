import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  Inject,
  Logger,
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { UpdateArtworkFolderCommand } from '../UpdateArtworkFolder.command';
import {
  ArtworkFolder,
  IArtworkFolderRepository,
} from 'apps/artwork-service/src/domain';

@CommandHandler(UpdateArtworkFolderCommand)
export class UpdateArtworkFolderHandler implements ICommandHandler<UpdateArtworkFolderCommand> {
  private readonly logger = new Logger(UpdateArtworkFolderHandler.name);

  constructor(
    @Inject(IArtworkFolderRepository)
    private readonly repo: IArtworkFolderRepository,
  ) {}

  async execute(command: UpdateArtworkFolderCommand): Promise<ArtworkFolder> {
    const reqId = `updateFolder:${Date.now()}`;
    const { id, input } = command;

    this.logger.log(`[${reqId}] Start updating folder id=${id}`, { input });

    if (!id) {
      throw new BadRequestException('Folder ID is required.');
    }
    if (!input || Object.keys(input).length === 0) {
      throw new BadRequestException('No fields provided for update.');
    }

    try {
      const existing = await this.repo.findById(id);
      if (!existing) {
        this.logger.warn(`[${reqId}] Folder not found id=${id}`);
        throw new NotFoundException(`Folder with id=${id} not found.`);
      }

      const updateData: Partial<ArtworkFolder> = {
        name: input.name ?? existing.name,
        parentId:
          input.parentId === undefined ? existing.parentId : input.parentId,
      };

      const updated = await this.repo.update(id, updateData);

      if (!updated) {
        this.logger.error(`[${reqId}] Update returned null for id=${id}`);
        throw new InternalServerErrorException(
          'Failed to update artwork folder.',
        );
      }

      this.logger.log(`[${reqId}] Successfully updated folder id=${id}`);
      return updated;
    } catch (err) {
      this.logger.error(
        `[${reqId}] Failed to update folder id=${id}`,
        err.stack || err,
      );

      if (
        err instanceof NotFoundException ||
        err instanceof BadRequestException
      )
        throw err;
      throw new InternalServerErrorException(
        'Unexpected error while updating artwork folder.',
      );
    }
  }
}

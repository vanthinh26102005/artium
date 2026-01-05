import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { DeleteArtworkFolderCommand } from '../DeleteArtworkFolder.command';
import { IArtworkFolderRepository } from 'apps/artwork-service/src/domain';

@CommandHandler(DeleteArtworkFolderCommand)
export class DeleteArtworkFolderHandler implements ICommandHandler<DeleteArtworkFolderCommand> {
  private readonly logger = new Logger(DeleteArtworkFolderHandler.name);
  constructor(@Inject(IArtworkFolderRepository) private readonly repo: IArtworkFolderRepository) {}

  async execute(command: DeleteArtworkFolderCommand): Promise<boolean> {
    const reqId = `deleteFolder:${Date.now()}`;
    this.logger.log(`[${reqId}] start id=${command.id}`);

    try {
      const ok = await this.repo.delete(command.id);
      this.logger.log(`[${reqId}] deleted=${ok} id=${command.id}`);
      return ok;
    } catch (err) {
      this.logger.error(`[${reqId}] failed id=${command.id}`, err.stack || err);
      throw err;
    }
  }
}

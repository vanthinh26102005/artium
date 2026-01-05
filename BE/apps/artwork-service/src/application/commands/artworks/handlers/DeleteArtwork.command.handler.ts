import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { DeleteArtworkCommand } from '../DeleteArtwork.command';
import { IArtworkRepository } from 'apps/artwork-service/src/domain';

@CommandHandler(DeleteArtworkCommand)
export class DeleteArtworkHandler implements ICommandHandler<DeleteArtworkCommand> {
  private readonly logger = new Logger(DeleteArtworkHandler.name);

  constructor(@Inject(IArtworkRepository) private readonly repo: IArtworkRepository) {}

  async execute(command: DeleteArtworkCommand) {
    const reqId = `delete:${Date.now()}`;
    this.logger.log(`[${reqId}] deleting artwork id=${command.id}`);

    try {
      const ok = await this.repo.delete(command.id);
      this.logger.log(`[${reqId}] delete result id=${command.id} ok=${ok}`);
      return ok;
    } catch (err) {
      this.logger.error(`[${reqId}] delete failed`, err.stack || err);
      throw err;
    }
  }
}

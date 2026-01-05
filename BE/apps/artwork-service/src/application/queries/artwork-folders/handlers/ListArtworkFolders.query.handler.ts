import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { ListArtworkFoldersQuery } from '../ListArtworkFolders.query';
import { IArtworkFolderRepository } from 'apps/artwork-service/src/domain';

@QueryHandler(ListArtworkFoldersQuery)
export class ListArtworkFoldersHandler implements IQueryHandler<ListArtworkFoldersQuery> {
  private readonly logger = new Logger(ListArtworkFoldersHandler.name);
  constructor(@Inject(IArtworkFolderRepository) private readonly repo: IArtworkFolderRepository) {}

  async execute(query: ListArtworkFoldersQuery) {
    const reqId = `listFolders:${Date.now()}`;
    this.logger.debug(`[${reqId}] start options=`, query.options);
    const folders = await this.repo.find(query.options ?? {});
    this.logger.debug(`[${reqId}] returned=${folders.length}`);
    return folders;
  }
}

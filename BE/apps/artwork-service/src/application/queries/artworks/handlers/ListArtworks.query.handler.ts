import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { ListArtworksQuery } from '../ListArtworks.query';
import { IArtworkRepository } from 'apps/artwork-service/src/domain';

@QueryHandler(ListArtworksQuery)
export class ListArtworksHandler implements IQueryHandler<ListArtworksQuery> {
  private readonly logger = new Logger(ListArtworksHandler.name);

  constructor(@Inject(IArtworkRepository) private readonly repo: IArtworkRepository) {}

  async execute(query: ListArtworksQuery) {
    const reqId = `q:list:${Date.now()}`;
    this.logger.debug(`[${reqId}] list artworks`, { options: query.options });
    try {
      return await this.repo.find(query.options);
    } catch (err) {
      this.logger.error(`[${reqId}] list failed`, err.stack || err);
      throw err;
    }
  }
}

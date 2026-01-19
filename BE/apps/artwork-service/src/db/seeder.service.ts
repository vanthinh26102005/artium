import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tag, Artwork, ArtworkFolder } from '../domain';
import {
  artworksSeed,
  artworkFoldersSeed,
  tagsSeed,
} from './seeds/artworks.seed';

@Injectable()
export class SeederService {
  constructor(
    @InjectRepository(Artwork)
    private readonly artworkRepository: Repository<Artwork>,
    @InjectRepository(ArtworkFolder)
    private readonly artworkFolderRepository: Repository<ArtworkFolder>,
    @InjectRepository(Tag)
    private readonly tagRepository: Repository<Tag>,
  ) {}

  async seed() {
    for (const tag of tagsSeed) {
      const existingTag = await this.tagRepository.findOne({
        where: { name: tag.name },
      });
      if (!existingTag) {
        await this.tagRepository.save(this.tagRepository.create(tag));
      }
    }

    for (const folder of artworkFoldersSeed) {
      const existingFolder = await this.artworkFolderRepository.findOne({
        where: { name: folder.name, sellerId: folder.sellerId },
      });
      if (!existingFolder) {
        await this.artworkFolderRepository.save(
          this.artworkFolderRepository.create(folder),
        );
      }
    }

    for (const artwork of artworksSeed) {
      const existingArtwork = await this.artworkRepository.findOne({
        where: { title: artwork.title, sellerId: artwork.sellerId },
      });
      if (!existingArtwork) {
        await this.artworkRepository.save(
          this.artworkRepository.create(artwork),
        );
      }
    }
  }
}

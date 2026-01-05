import { AbstractEntity } from "@app/common";
import { CreateDateColumn, Entity, Index, PrimaryColumn } from "typeorm";

@Entity({ name: 'artwork_tags' })
@Index(['artworkId', 'tagId'], { unique: true })
@Index(['tagId'])
export class ArtworkTag extends AbstractEntity {
  @PrimaryColumn({ name: 'artwork_id', type: 'uuid' })
  artworkId!: string;

  @PrimaryColumn({ name: 'tag_id', type: 'uuid' })
  tagId!: string;
}

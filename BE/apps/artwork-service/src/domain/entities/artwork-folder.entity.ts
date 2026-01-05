import { AbstractEntity } from "@app/common";
import { Column, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { Artwork } from "./artworks.entity";

@Entity({ name: "artwork_folders" })
@Index(['sellerId'])
@Index(['parentId'])
@Index(['sellerId', 'name'])
export class ArtworkFolder extends AbstractEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: "seller_id", type: "uuid" })
  sellerId!: string;

  @Column({ type: "varchar", length: 255 })
  name!: string;

  @Column({ name: "parent_id", type: "uuid", nullable: true })
  parentId?: string;

  @ManyToOne(() => ArtworkFolder, (folder) => folder.children, {
    nullable: true,
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "parent_id" })
  parent: ArtworkFolder | null;

  @OneToMany(() => ArtworkFolder, (folder) => folder.parent)
  children?: ArtworkFolder[];

  @OneToMany(() => Artwork, (artwork) => artwork.folder)
  artworks: Artwork[];
}

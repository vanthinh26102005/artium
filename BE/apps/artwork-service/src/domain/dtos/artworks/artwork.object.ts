import { Field, ObjectType, Float, Int } from '@nestjs/graphql';
import { ArtworkImage, ArtworkStatus, GraphQLJSONObject, Weight, Dimensions } from '@app/common';
import { ArtworkFolderObject } from '../artwork-folder/artwork-folder.object';
import { TagObject } from '../tags/tag.object';

@ObjectType()
export class ArtworkObject {
  @Field(() => String)
  id!: string;

  @Field(() => String)
  sellerId!: string;

  @Field(() => String)
  title!: string;

  @Field({ nullable: true })
  description?: string;

  @Field(() => Int, { nullable: true })
  creationYear?: number;

  @Field({ nullable: true })
  editionRun?: string;

  @Field(() => GraphQLJSONObject, { nullable: true })
  dimensions?: Dimensions; 

  @Field(() => GraphQLJSONObject, { nullable: true })
  weight?: Weight; 

  @Field({ nullable: true })
  materials?: string;

  @Field(() => [String], { nullable: true })
  location?: string[];

  @Field(() => Float, { nullable: true })
  price?: number;

  @Field({ nullable: true })
  currency?: string;

  @Field(() => Int)
  quantity!: number;

  @Field(() => ArtworkStatus)
  status!: ArtworkStatus;

  @Field(() => Boolean)
  isPublished!: boolean;

  @Field(() => ArtworkFolderObject, { nullable: true })
  folder?: ArtworkFolderObject;

  @Field(() => [TagObject], { nullable: true })
  tags?: TagObject[];

  @Field(() => [ArtworkImage], { nullable: true })
  images?: ArtworkImage[];

  @Field()
  createdAt!: Date;

  @Field()
  updatedAt!: Date;
}

import { AbstractEntity } from '@app/common';
import { Field, ID, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class ArtworkFolderObject extends AbstractEntity {
  @Field(() => ID)
  id!: string;

  @Field(() => String)
  sellerId!: string;

  @Field()
  name!: string;

  @Field({ nullable: true })
  parentId?: string;

  @Field(() => [ArtworkFolderObject], { nullable: true })
  children?: ArtworkFolderObject[];
}

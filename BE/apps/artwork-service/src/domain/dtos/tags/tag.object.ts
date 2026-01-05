import { extend, Field, ID, ObjectType } from '@nestjs/graphql';
import { AbstractEntity, TagStatus } from '@app/common';

@ObjectType('Tag')
export class TagObject extends AbstractEntity {
  @Field(() => ID)
  id!: string;

  @Field()
  name!: string;

  @Field(() => String)
  status!: TagStatus;

  @Field({ nullable: true })
  sellerId?: string;
}

import { extend, Field, ID, ObjectType } from '@nestjs/graphql';
import { AbstractEntity } from '../../entities/abstract.entity';
import { TagStatus } from '../../enums/tag.enum';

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

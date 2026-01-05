import { Field, InputType, Int } from '@nestjs/graphql';
import { IsOptional, IsInt } from 'class-validator';

@InputType()
export class FindTagsArgs {
  @Field(() => Int, { nullable: true })
  @IsOptional()
  @IsInt()
  skip?: number;

  @Field(() => Int, { nullable: true })
  @IsOptional()
  @IsInt()
  take?: number;

  @Field({ nullable: true })
  @IsOptional()
  sellerId?: string;

  @Field({ nullable: true })
  @IsOptional()
  status?: string;
}

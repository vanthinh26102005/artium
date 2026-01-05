import { Field, InputType } from '@nestjs/graphql';
import { IsOptional, IsString, IsNotEmpty } from 'class-validator';
import { TagStatus } from '@app/common';

@InputType()
export class CreateTagInput {
  @Field()
  @IsString()
  @IsNotEmpty()
  name!: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  sellerId?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  status?: TagStatus;
}

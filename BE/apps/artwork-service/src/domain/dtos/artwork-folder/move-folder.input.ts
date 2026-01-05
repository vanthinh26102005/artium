import { Field, InputType } from '@nestjs/graphql';
import { IsOptional, IsString } from 'class-validator';

@InputType()
export class MoveFolderInput {
  @Field()
  @IsString()
  folderId!: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  newParentId?: string;
}
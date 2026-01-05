import { ArtworkStatus } from '@app/common';
import { Field, InputType, Int } from '@nestjs/graphql';
import { IsEnum, IsNumber, IsOptional, IsString, Min } from 'class-validator';

@InputType()
export class FindManyArtworkInput {
  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  sellerId?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  q?: string; // search by title or description

  @Field(() => ArtworkStatus, { nullable: true })
  @IsOptional()
  @IsEnum(ArtworkStatus)
  status?: ArtworkStatus;

  @Field(() => Int, { nullable: true, description: 'Minimum price' })
  @IsOptional()
  @IsNumber() 
  @Min(0)     
  minPrice?: number;

  @Field(() => Int, { nullable: true, description: 'Maximum price' })
  @IsOptional()
  @IsNumber() 
  @Min(0)     
  maxPrice?: number;

  @Field(() => Int, { nullable: true })
  @IsOptional()
  skip?: number;

  @Field(() => Int, { nullable: true })
  @IsOptional()
  take?: number;
}

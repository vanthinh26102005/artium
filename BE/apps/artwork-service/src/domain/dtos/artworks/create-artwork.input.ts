import { ArtworkImageInput, ArtworkStatus, Dimensions, Weight } from '@app/common';
import { Field, Float, InputType, Int } from '@nestjs/graphql';
import { IsBoolean, IsEnum, IsOptional, IsString, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

@InputType()
export class CreateArtworkInput {
  @Field(() => String)
  @IsString()
  sellerId!: string;

  @Field(() => String)
  @IsString()
  title!: string;

  @Field({ nullable: true })
  @IsOptional()
  description?: string;

  @Field(() => Int, { nullable: true })
  @IsOptional()
  creationYear?: number;

  @Field({ nullable: true })
  @IsOptional()
  editionRun?: string;

  @Field(() => [Float], { nullable: true })
  @IsOptional()
  dimensions?: Dimensions;

  @Field(() => [Float], { nullable: true })
  @IsOptional()
  weight?: Weight;

  @Field({ nullable: true })
  @IsOptional()
  materials?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  location?: string;

  @Field(() => Float, { nullable: true })
  @IsOptional()
  price?: string;

  @Field({ nullable: true })
  @IsOptional()
  currency?: string;

  @Field(() => Int, { defaultValue: 1 })
  @IsOptional()
  quantity!: number;

  @Field(() => ArtworkStatus, { defaultValue: ArtworkStatus.DRAFT })
  @IsOptional()
  @IsEnum(ArtworkStatus)
  status!: ArtworkStatus;

  @Field(() => Boolean, { defaultValue: false })
  @IsOptional()
  @IsBoolean()
  isPublished!: boolean;

  @Field(() => String, { nullable: true })
  @IsOptional()
  folderId?: string;

  @Field(() => [String], { nullable: true })
  @IsOptional()
  tagIds?: string[];

  @Field(() => [ArtworkImageInput], { nullable: true })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ArtworkImageInput)
  images?: ArtworkImageInput[];
}

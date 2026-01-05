import { Field, ObjectType, InputType } from '@nestjs/graphql';
import { IsString, IsOptional, IsUrl, IsNumber } from 'class-validator';

@ObjectType()
export class ArtworkImage {
  @Field(() => String)
  id!: string;

  @Field(() => String)
  publicId!: string;

  @Field(() => String)
  url!: string;

  @Field(() => String)
  secureUrl!: string;

  @Field(() => String, { nullable: true })
  format?: string;

  @Field(() => Number, { nullable: true })
  width?: number;

  @Field(() => Number, { nullable: true })
  height?: number;

  @Field(() => Number, { nullable: true })
  size?: number;

  @Field(() => String, { nullable: true })
  resourceType?: string;

  @Field(() => String, { nullable: true })
  folder?: string;

  @Field(() => Date, { nullable: true })
  createdAt?: Date;

  @Field(() => String, { nullable: true })
  altText?: string;

  @Field(() => Number, { nullable: true })
  order?: number;

  @Field(() => Boolean, { nullable: true })
  isPrimary?: boolean;
}

@InputType()
export class ArtworkImageInput {
  @Field(() => String)
  @IsString()
  publicId!: string;

  @Field(() => String)
  @IsString()
  url!: string;

  @Field(() => String)
  @IsUrl()
  secureUrl!: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  format?: string;

  @Field(() => Number, { nullable: true })
  @IsOptional()
  @IsNumber()
  width?: number;

  @Field(() => Number, { nullable: true })
  @IsOptional()
  @IsNumber()
  height?: number;

  @Field(() => Number, { nullable: true })
  @IsOptional()
  @IsNumber()
  size?: number;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  resourceType?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  folder?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  altText?: string;

  @Field(() => Number, { nullable: true })
  @IsOptional()
  @IsNumber()
  order?: number;

  @Field(() => Boolean, { nullable: true })
  @IsOptional()
  isPrimary?: boolean;
}

@InputType()
export class CreateArtworkImageInput {
  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  altText?: string;

  @Field(() => Number, { nullable: true })
  @IsOptional()
  @IsNumber()
  order?: number;

  @Field(() => Boolean, { nullable: true })
  @IsOptional()
  isPrimary?: boolean;
}

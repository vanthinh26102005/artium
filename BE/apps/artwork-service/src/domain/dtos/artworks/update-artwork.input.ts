import { Field, InputType, PartialType } from '@nestjs/graphql';
import { CreateArtworkInput } from './create-artwork.input';

@InputType()
export class UpdateArtworkInput extends PartialType(CreateArtworkInput) {}

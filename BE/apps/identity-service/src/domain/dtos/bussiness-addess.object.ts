import { ApiProperty } from '@nestjs/swagger';

export class BusinessAddress {
  @ApiProperty({ required: false })
  line1?: string;

  @ApiProperty({ required: false })
  line2?: string;

  @ApiProperty({ required: false })
  city?: string;

  @ApiProperty({ required: false })
  state?: string;

  @ApiProperty({ required: false })
  postalCode?: string;

  @ApiProperty({ required: false })
  country?: string;
}

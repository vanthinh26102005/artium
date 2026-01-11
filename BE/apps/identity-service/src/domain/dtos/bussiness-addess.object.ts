import { ApiProperty } from '@nestjs/swagger';

export class BusinessAddress {
  @ApiProperty({ example: '123 Main Street', required: false, description: 'Address line 1' })
  line1?: string;

  @ApiProperty({ example: 'Suite 456', required: false, description: 'Address line 2' })
  line2?: string;

  @ApiProperty({ example: 'Ho Chi Minh City', required: false, description: 'City name' })
  city?: string;

  @ApiProperty({ example: 'Ho Chi Minh', required: false, description: 'State or province' })
  state?: string;

  @ApiProperty({ example: '700000', required: false, description: 'Postal or ZIP code' })
  postalCode?: string;

  @ApiProperty({ example: 'Vietnam', required: false, description: 'Country name' })
  country?: string;
}

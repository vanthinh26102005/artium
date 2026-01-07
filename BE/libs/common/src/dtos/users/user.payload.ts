import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '../../enums/user-role.enum';

export class UserPayload {
  @ApiProperty()
  id: string;

  @ApiProperty()
  email: string;

  @ApiProperty({ required: false })
  fullName?: string;

  @ApiProperty({ required: false })
  avatarUrl?: string;

  @ApiProperty({ required: false })
  googleId?: string;

  @ApiProperty()
  isEmailVerified: boolean;

  @ApiProperty({ enum: UserRole, isArray: true })
  roles: UserRole[];

  @ApiProperty({ required: false })
  stripeCustomerId?: string;

  @ApiProperty({ type: String, format: 'date-time', required: false })
  lastLogin?: Date;

  @ApiProperty()
  isActive: boolean;
}

import { Field, ObjectType } from '@nestjs/graphql';
import { UserPayload } from './payload';

@ObjectType()
export class LoginResponse {
  @Field()
  accessToken: string;

  @Field()
  refreshToken: string;

  @Field(() => UserPayload)
  user: UserPayload;
}

@ObjectType()
export class RequestOtpResponse {
  @Field()
  success: boolean;

  @Field()
  message: string;
}
@ObjectType()
export class RequestPasswordResetResponse {
  @Field()
  success: boolean;

  @Field()
  message: string;
}

@ObjectType()
export class VerifyPasswordResetResponse {
  @Field()
  success: boolean;

  @Field({ description: 'Token tạm thời để xác nhận mật khẩu mới' })
  resetToken: string;
}

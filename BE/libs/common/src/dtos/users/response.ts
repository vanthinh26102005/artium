import { Field, ObjectType } from '@nestjs/graphql';

/**
 * GraphQL response type cho yêu cầu gửi OTP.
 */
@ObjectType()
export class RequestOtpResponse {
  @Field()
  success: boolean;

  @Field()
  message: string;
}

/**
 * GraphQL response type cho yêu cầu khởi tạo reset mật khẩu.
 */
@ObjectType()
export class RequestPasswordResetResponse {
  @Field()
  success: boolean;

  @Field()
  message: string;
}

/**
 * GraphQL response type cho bước xác minh reset mật khẩu.
 */
@ObjectType()
export class VerifyPasswordResetResponse {
  @Field()
  success: boolean;

  @Field({ description: 'Token tạm thời để xác nhận mật khẩu mới' })
  resetToken: string;
}

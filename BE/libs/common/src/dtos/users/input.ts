import { Field, InputType } from '@nestjs/graphql';
import { IsEmail, IsNotEmpty, IsString, Length, MinLength, Matches } from 'class-validator';

@InputType()
export class UserRegisterInput {
  @Field()
  @IsString()
  firstName: string;

  @Field()
  @IsEmail()
  email: string;

  @Field()
  @IsString()
  @MinLength(6, { message: 'Mật khẩu phải có ít nhất 6 ký tự' })
  password: string;
}

@InputType()
export class CompleteUserRegisterInput {
  @Field()
  @IsEmail()
  email: string;

  @Field()
  @IsString()
  @Length(4, 4, { message: 'OTP phải có 4 chữ số' })
  otp: string;
}

@InputType()
export class RequestPasswordResetInput {
  @Field()
  @IsEmail()
  @IsNotEmpty()
  email: string;
}

@InputType()
export class VerifyPasswordResetInput {
  @Field()
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @Field()
  @IsString()
  @IsNotEmpty()
  otp: string;
}

@InputType()
export class ConfirmPasswordResetInput {
  @Field()
  @IsEmail()
  @IsNotEmpty()
  email: string;

  /**
   * Token này sẽ được trả về từ bước xác thực thành công,
   * để đảm bảo chỉ user đã xác thực mới có thể đổi mật khẩu.
   */
  @Field()
  @IsString()
  @IsNotEmpty()
  resetToken: string;

  @Field()
  @IsString()
  @MinLength(8, { message: 'Mật khẩu phải có ít nhất 8 ký tự' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
    message: 'Mật khẩu phải chứa ít nhất 1 chữ hoa, 1 chữ thường, 1 số và 1 ký tự đặc biệt'
  })
  newPassword: string;

  @Field()
  @IsString()
  @IsNotEmpty({ message: 'Xác nhận mật khẩu không được để trống' })
  confirmPassword: string;
}

@InputType()
export class GoogleLoginInput {
  @Field()
  @IsString()
  @IsNotEmpty()
  idToken: string;
}

@InputType()
export class EmailLoginInput {
  @Field()
  @IsString()
  email: string; 
  
  @Field()
  @IsString()
  @MinLength(6)
  password: string;
}
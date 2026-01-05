import { User } from "../entities/user.entity";
import { Field, InputType } from '@nestjs/graphql';
import { IsEmail, IsNotEmpty, IsString, Length, MinLength } from 'class-validator';

export type CreateUserInput = Omit<User, "id" | "createdAt" | "updatedAt" >;

export type UpdateUserInput = Partial<Omit<User, "id" | "createdAt" | "updatedAt">>;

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
  newPassword: string;

  @Field()
  @IsString()
  @MinLength(8, { message: 'Mật khẩu phải có ít nhất 8 ký tự' })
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

@InputType()
export class BusinessAddressInput {
  @Field({ nullable: true })
  line1?: string;

  @Field({ nullable: true })
  line2?: string;

  @Field({ nullable: true })
  city?: string;

  @Field({ nullable: true })
  state?: string;

  @Field({ nullable: true })
  postalCode?: string;

  @Field({ nullable: true })
  country?: string;
}

import {
  GetUserProfileDto,
  LoginGoogleDto,
  PasswordResetConfirmDto,
  PasswordResetRequestDto,
  PasswordResetVerifyDto,
  RegisterCompleteDto,
  RegisterInitiateDto,
} from '@app/common';
import {
  BadRequestException,
  Controller,
  HttpException,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { v4 as uuidv4 } from 'uuid';
import {
  CompleteUserRegistrationCommand,
  ConfirmNewPasswordCommand,
  GetUserByIdQuery,
  InitiateUserRegistrationCommand,
  LoginByEmailCommand,
  LoginByGoogleCommand,
  RequestPasswordResetCommand,
  VerifyPasswordResetCommand,
} from '../../application';
import { EmailLoginInput, LoginResponse, UserPayload } from '../../domain';

@Controller()
export class UsersMicroserviceController {
  private readonly logger = new Logger(UsersMicroserviceController.name);

  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  private isValidEmail(email: string): boolean {
    if (!email || typeof email !== 'string') return false;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email.trim());
  }

  private sanitizeEmail(email: string | undefined): string {
    if (!email) return '[no email provided]';
    const [localPart, domain] = email.split('@');
    if (!domain) return '[invalid email format]';
    const maskedLocal =
      localPart.length > 2 ? `${localPart.substring(0, 2)}***` : '***';
    return `${maskedLocal}@${domain}`;
  }

  @MessagePattern({ cmd: 'get_user_profile' })
  async getUserProfile(
    @Payload() data: GetUserProfileDto,
  ): Promise<UserPayload> {
    const requestId = uuidv4();
    this.logger.log(
      `[IdentityMicroserviceController] [ReqID: ${requestId}] - Getting user profile`,
      {
        email: this.sanitizeEmail(data?.user?.email),
      },
    );

    try {
      if (!data || !data.user) {
        throw new BadRequestException('User data is required');
      }

      if (!data.user.id || data.user.id.trim() === '') {
        throw new BadRequestException('User ID is required');
      }

      this.logger.log(
        `[IdentityMicroserviceController] [ReqID: ${requestId}] - User profile retrieved successfully`,
      );
      return data.user;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        `[IdentityMicroserviceController] [ReqID: ${requestId}] - Unexpected error getting user profile`,
        {
          userId: data?.user?.id,
          error: error.message,
          stack: error.stack,
        },
      );
      throw new InternalServerErrorException(
        'Failed to retrieve user profile. Please try again later.',
      );
    }
  }

  @MessagePattern({ cmd: 'get_user_by_id' })
  async getUserById(@Payload() data: { userId: string }): Promise<UserPayload> {
    const requestId = uuidv4();
    this.logger.log(
      `[IdentityMicroserviceController] [ReqID: ${requestId}] - Getting user by ID`,
      {
        userId: data?.userId || '[no user ID]',
      },
    );

    try {
      if (!data || !data.userId || data.userId.trim() === '') {
        throw new BadRequestException('User ID is required');
      }

      if (data.userId.length < 10) {
        throw new BadRequestException('Invalid user ID format');
      }

      const user = await this.queryBus.execute(
        new GetUserByIdQuery(data.userId),
      );

      if (!user) {
        this.logger.warn(
          `[IdentityMicroserviceController] [ReqID: ${requestId}] - User not found`,
          {
            userId: data.userId,
          },
        );
        throw new NotFoundException(`User with ID ${data.userId} not found`);
      }

      this.logger.log(
        `[IdentityMicroserviceController] [ReqID: ${requestId}] - User retrieved successfully`,
        {
          userId: data.userId,
        },
      );
      return user;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        `[IdentityMicroserviceController] [ReqID: ${requestId}] - Unexpected error getting user by ID`,
        {
          userId: data?.userId,
          error: error.message,
          stack: error.stack,
        },
      );
      throw new InternalServerErrorException(
        'Failed to retrieve user. Please try again later.',
      );
    }
  }

  @MessagePattern({ cmd: 'login_email' })
  async loginEmail(
    @Payload() loginInput: EmailLoginInput,
  ): Promise<LoginResponse> {
    const requestId = uuidv4();
    this.logger.log(
      `[IdentityMicroserviceController] [ReqID: ${requestId}] - User login attempt`,
      {
        email: this.sanitizeEmail(loginInput?.email),
      },
    );

    try {
      if (!loginInput) {
        throw new BadRequestException('Login input is required');
      }

      if (!loginInput.email || loginInput.email.trim() === '') {
        throw new BadRequestException('Email is required');
      }

      if (!this.isValidEmail(loginInput.email)) {
        throw new BadRequestException('Invalid email format');
      }

      if (!loginInput.password || loginInput.password.trim() === '') {
        throw new BadRequestException('Password is required');
      }

      if (loginInput.password.length < 8) {
        throw new BadRequestException(
          'Password must be at least 8 characters long',
        );
      }

      const result = await this.commandBus.execute(
        new LoginByEmailCommand(loginInput),
      );

      this.logger.log(
        `[IdentityMicroserviceController] [ReqID: ${requestId}] - Login successful`,
        {
          email: this.sanitizeEmail(loginInput.email),
        },
      );
      return result;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        `[IdentityMicroserviceController] [ReqID: ${requestId}] - Unexpected login error`,
        {
          email: this.sanitizeEmail(loginInput?.email),
          error: error.message,
          stack: error.stack,
        },
      );
      throw new InternalServerErrorException(
        'Login failed. Please try again later.',
      );
    }
  }

  @MessagePattern({ cmd: 'login_google' })
  async loginGoogle(
    @Payload() loginInput: LoginGoogleDto,
  ): Promise<LoginResponse> {
    const requestId = uuidv4();
    this.logger.log(
      `[IdentityMicroserviceController] [ReqID: ${requestId}] - User Google login attempt`,
    );

    try {
      if (!loginInput) {
        throw new BadRequestException('Google login input is required');
      }

      if (!loginInput.idToken || loginInput.idToken.trim() === '') {
        throw new BadRequestException('Google ID token is required');
      }

      if (loginInput.idToken.length < 20) {
        throw new BadRequestException('Invalid Google ID token format');
      }

      const result = await this.commandBus.execute(
        new LoginByGoogleCommand(loginInput),
      );

      this.logger.log(
        `[IdentityMicroserviceController] [ReqID: ${requestId}] - Google login successful`,
      );
      return result;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        `[IdentityMicroserviceController] [ReqID: ${requestId}] - Unexpected Google login error`,
        {
          error: error.message,
          stack: error.stack,
        },
      );
      throw new InternalServerErrorException(
        'Google login failed. Please try again later.',
      );
    }
  }

  @MessagePattern({ cmd: 'initiate_registeration' })
  async initiateRegistration(
    @Payload() input: RegisterInitiateDto,
  ): Promise<{ success: boolean; message: string }> {
    const requestId = uuidv4();
    this.logger.log(
      `[IdentityMicroserviceController] [ReqID: ${requestId}] - Initiating user registration`,
      {
        email: this.sanitizeEmail(input?.email),
      },
    );

    try {
      if (!input) {
        throw new BadRequestException('Registration input is required');
      }

      if (!input.email || input.email.trim() === '') {
        throw new BadRequestException('Email is required');
      }

      if (!this.isValidEmail(input.email)) {
        throw new BadRequestException('Invalid email format');
      }

      if (!input.password || input.password.trim() === '') {
        throw new BadRequestException('Password is required');
      }

      if (input.password.length < 8) {
        throw new BadRequestException(
          'Password must be at least 8 characters long',
        );
      }

      if (input.password.length > 128) {
        throw new BadRequestException(
          'Password must be less than 128 characters long',
        );
      }

      if (!input.firstName || input.firstName.trim() === '') {
        throw new BadRequestException('First name is required');
      }

      await this.commandBus.execute(new InitiateUserRegistrationCommand(input));

      this.logger.log(
        `[IdentityMicroserviceController] [ReqID: ${requestId}] - Registration initiated successfully`,
        {
          email: this.sanitizeEmail(input.email),
        },
      );
      return { success: true, message: 'OTP sent successfully' };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        `[IdentityMicroserviceController] [ReqID: ${requestId}] - Unexpected registration initiation error`,
        {
          email: this.sanitizeEmail(input?.email),
          error: error.message,
          stack: error.stack,
        },
      );
      throw new InternalServerErrorException(
        'Registration initiation failed. Please try again later.',
      );
    }
  }

  @MessagePattern({ cmd: 'complete_registeration' })
  async completeRegistration(
    @Payload() input: RegisterCompleteDto,
  ): Promise<LoginResponse> {
    const requestId = uuidv4();
    this.logger.log(
      `[IdentityMicroserviceController] [ReqID: ${requestId}] - Completing user registration`,
      {
        email: this.sanitizeEmail(input?.email),
      },
    );

    try {
      if (!input) {
        throw new BadRequestException(
          'Registration completion input is required',
        );
      }

      if (!input.email || input.email.trim() === '') {
        throw new BadRequestException('Email is required');
      }

      if (!this.isValidEmail(input.email)) {
        throw new BadRequestException('Invalid email format');
      }

      if (!input.otp || input.otp.trim() === '') {
        throw new BadRequestException('OTP is required');
      }

      if (!/^\d{6}$/.test(input.otp)) {
        throw new BadRequestException('OTP must be exactly 6 digits');
      }

      const result = await this.commandBus.execute(
        new CompleteUserRegistrationCommand(input),
      );

      this.logger.log(
        `[IdentityMicroserviceController] [ReqID: ${requestId}] - Registration completed successfully`,
        {
          email: this.sanitizeEmail(input.email),
        },
      );
      return result;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        `[IdentityMicroserviceController] [ReqID: ${requestId}] - Unexpected registration completion error`,
        {
          email: this.sanitizeEmail(input?.email),
          error: error.message,
          stack: error.stack,
        },
      );
      throw new InternalServerErrorException(
        'Registration completion failed. Please try again later.',
      );
    }
  }

  @MessagePattern({ cmd: 'request_password_reset' })
  async requestPasswordReset(
    @Payload() input: PasswordResetRequestDto,
  ): Promise<{ success: boolean; message: string }> {
    const requestId = uuidv4();
    this.logger.log(
      `[IdentityMicroserviceController] [ReqID: ${requestId}] - Requesting password reset`,
      {
        email: this.sanitizeEmail(input?.email),
      },
    );

    try {
      if (!input) {
        throw new BadRequestException(
          'Password reset request input is required',
        );
      }

      if (!input.email || input.email.trim() === '') {
        throw new BadRequestException('Email is required');
      }

      if (!this.isValidEmail(input.email)) {
        throw new BadRequestException('Invalid email format');
      }

      await this.commandBus.execute(new RequestPasswordResetCommand(input));

      this.logger.log(
        `[IdentityMicroserviceController] [ReqID: ${requestId}] - Password reset request processed`,
        {
          email: this.sanitizeEmail(input.email),
        },
      );
      return {
        success: true,
        message: 'If email exists, reset instructions will be sent',
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        `[IdentityMicroserviceController] [ReqID: ${requestId}] - Unexpected password reset request error`,
        {
          email: this.sanitizeEmail(input?.email),
          error: error.message,
          stack: error.stack,
        },
      );
      throw new InternalServerErrorException(
        'Password reset request failed. Please try again later.',
      );
    }
  }

  @MessagePattern({ cmd: 'password_reset_verify' })
  async verifyPasswordReset(
    @Payload() input: PasswordResetVerifyDto,
  ): Promise<{ valid: boolean }> {
    const requestId = uuidv4();
    this.logger.log(
      `[IdentityMicroserviceController] [ReqID: ${requestId}] - Verifying password reset`,
      {
        email: this.sanitizeEmail(input?.email),
      },
    );

    try {
      if (!input) {
        throw new BadRequestException(
          'Password reset verification input is required',
        );
      }

      if (!input.email || input.email.trim() === '') {
        throw new BadRequestException('Email is required');
      }

      if (!this.isValidEmail(input.email)) {
        throw new BadRequestException('Invalid email format');
      }

      if (!input.otp || input.otp.trim() === '') {
        throw new BadRequestException('OTP is required');
      }

      const result = await this.queryBus.execute(
        new VerifyPasswordResetCommand(input),
      );

      this.logger.log(
        `[IdentityMicroserviceController] [ReqID: ${requestId}] - Password reset verified successfully`,
        {
          email: this.sanitizeEmail(input.email),
        },
      );
      return result;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        `[IdentityMicroserviceController] [ReqID: ${requestId}] - Unexpected password reset verification error`,
        {
          email: this.sanitizeEmail(input?.email),
          error: error.message,
          stack: error.stack,
        },
      );
      throw new InternalServerErrorException(
        'Password reset verification failed. Please try again later.',
      );
    }
  }

  @MessagePattern({ cmd: 'password_reset_confirm' })
  async confirmPasswordReset(
    @Payload() input: PasswordResetConfirmDto,
  ): Promise<LoginResponse> {
    const requestId = uuidv4();
    this.logger.log(
      `[IdentityMicroserviceController] [ReqID: ${requestId}] - Confirming new password`,
      {
        email: this.sanitizeEmail(input?.email),
      },
    );

    try {
      if (!input) {
        throw new BadRequestException(
          'Password reset confirmation input is required',
        );
      }

      if (!input.email || input.email.trim() === '') {
        throw new BadRequestException('Email is required');
      }

      if (!this.isValidEmail(input.email)) {
        throw new BadRequestException('Invalid email format');
      }

      if (!input.resetToken || input.resetToken.trim() === '') {
        throw new BadRequestException('Reset token is required');
      }

      if (!input.newPassword || input.newPassword.trim() === '') {
        throw new BadRequestException('New password is required');
      }

      if (!input.confirmPassword || input.confirmPassword.trim() === '') {
        throw new BadRequestException('Password confirmation is required');
      }

      if (input.newPassword.length < 8) {
        throw new BadRequestException(
          'New password must be at least 8 characters long',
        );
      }

      if (input.newPassword.length > 128) {
        throw new BadRequestException(
          'New password must be less than 128 characters long',
        );
      }

      if (input.newPassword !== input.confirmPassword) {
        throw new BadRequestException(
          'New password and confirmation do not match',
        );
      }

      const result = await this.commandBus.execute(
        new ConfirmNewPasswordCommand(input),
      );

      this.logger.log(
        `[IdentityMicroserviceController] [ReqID: ${requestId}] - Password reset confirmation successful`,
        {
          email: this.sanitizeEmail(input.email),
        },
      );
      return result;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        `[IdentityMicroserviceController] [ReqID: ${requestId}] - Unexpected password reset confirmation error`,
        {
          email: this.sanitizeEmail(input?.email),
          error: error.message,
          stack: error.stack,
        },
      );
      throw new InternalServerErrorException(
        'Password reset confirmation failed. Please try again later.',
      );
    }
  }
}

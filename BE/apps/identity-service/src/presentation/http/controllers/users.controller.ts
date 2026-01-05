import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  Param,
  Post,
  Put,
  Request,
  UseGuards
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam, ApiResponse, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { v4 as uuidv4 } from 'uuid';

import {
  CompleteUserRegisterInput,
  ConfirmPasswordResetInput,
  EmailLoginInput,
  GoogleLoginInput,
  LoginResponse,
  RequestOtpResponse,
  RequestPasswordResetInput,
  RequestPasswordResetResponse,
  UserPayload,
  UserRegisterInput,
  VerifyPasswordResetInput,
  VerifyPasswordResetResponse
} from '../../../domain';
import {
  CompleteUserRegistrationCommand,
  ConfirmNewPasswordCommand,
  GetUserByIdQuery,
  InitiateUserRegistrationCommand,
  LoginByEmailCommand,
  LoginByGoogleCommand,
  RequestPasswordResetCommand,
  VerifyPasswordResetCommand
} from '../../../application';
import { JwtAuthGuard } from '@app/auth';

/**
 * Controller for user authentication and management operations
 * Handles REST API endpoints for user authentication, registration, and profile management
 */
@ApiTags('users')
@Controller('users')
export class UsersController {
  private readonly logger = new Logger(UsersController.name);

  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  /**
   * Get current user profile information
   * Requires JWT authentication
   */
  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ 
    summary: 'Get current user profile',
    description: 'Retrieves the profile information of the currently authenticated user'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'User profile retrieved successfully',
    type: UserPayload 
  })
  @ApiUnauthorizedResponse({ description: 'Unauthorized - Invalid or missing JWT token' })
  async getProfile(@Request() req: any): Promise<UserPayload> {
    const requestId = uuidv4();
    this.logger.log(`[UsersController] [ReqID: ${requestId}] - Getting current user profile`);

    try {
      return req.user;
    } catch (error) {
      this.logger.error(`[UsersController] [ReqID: ${requestId}] - Failed to get user profile`, {
        error: error.message,
        stack: error.stack
      });
      throw new InternalServerErrorException('Failed to retrieve user profile');
    }
  }

  /**
   * Get user by ID
   * Retrieves public user profile information for a specific user ID
   */
  @Get(':userId')
  @ApiOperation({ 
    summary: 'Get user by ID',
    description: 'Retrieves public profile information for a specific user'
  })
  @ApiParam({ 
    name: 'userId', 
    description: 'The unique identifier of the user',
    type: 'string'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'User retrieved successfully',
    type: UserPayload 
  })
  @ApiResponse({ 
    status: 404, 
    description: 'User not found' 
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid user ID format' 
  })
  async getUserById(@Param('userId') userId: string): Promise<UserPayload> {
    const requestId = uuidv4();
    this.logger.log(`[UsersController] [ReqID: ${requestId}] - Getting user by ID: ${userId}`);

    try {
      // Input validation
      if (!userId || userId.trim() === '') {
        throw new BadRequestException('User ID is required');
      }

      if (userId.length < 10) {
        throw new BadRequestException('Invalid user ID format');
      }

      const user = await this.queryBus.execute(new GetUserByIdQuery(userId));
      
      if (!user) {
        this.logger.warn(`[UsersController] [ReqID: ${requestId}] - User not found: ${userId}`);
        throw new NotFoundException(`User with ID ${userId} not found`);
      }

      this.logger.log(`[UsersController] [ReqID: ${requestId}] - User retrieved successfully: ${userId}`);
      return user;
    } catch (error) {
      // Re-throw known exceptions
      if (error instanceof BadRequestException || error instanceof NotFoundException) {
        throw error;
      }

      this.logger.error(`[UsersController] [ReqID: ${requestId}] - Failed to get user by ID`, {
        userId,
        error: error.message,
        stack: error.stack
      });
      throw new InternalServerErrorException('Failed to retrieve user information');
    }
  }

  /**
   * User login with email and password
   * Authenticates user and returns JWT token
   */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'User login with email and password',
    description: 'Authenticates a user using email and password credentials'
  })
  @ApiBody({ 
    type: EmailLoginInput,
    description: 'User login credentials'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Login successful',
    type: LoginResponse 
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Invalid credentials' 
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid input format' 
  })
  async login(@Body() loginInput: EmailLoginInput): Promise<LoginResponse> {
    const requestId = uuidv4();
    this.logger.log(`[UsersController] [ReqID: ${requestId}] - User login attempt`, {
      email: this.sanitizeEmail(loginInput?.email)
    });

    try {
      // Input validation
      if (!loginInput) {
        throw new BadRequestException('Login input is required');
      }

      if (!loginInput.email || loginInput.email.trim() === '') {
        throw new BadRequestException('Email is required');
      }

      if (!loginInput.password || loginInput.password.trim() === '') {
        throw new BadRequestException('Password is required');
      }

      // Email format validation
      if (!this.isValidEmail(loginInput.email)) {
        throw new BadRequestException('Invalid email format');
      }

      const result = await this.commandBus.execute(new LoginByEmailCommand(loginInput));
      
      this.logger.log(`[UsersController] [ReqID: ${requestId}] - Login successful`, {
        email: this.sanitizeEmail(loginInput.email)
      });
      
      return result;
    } catch (error) {
      // Re-throw known exceptions
      if (error instanceof BadRequestException) {
        throw error;
      }

      this.logger.error(`[UsersController] [ReqID: ${requestId}] - Login failed`, {
        email: this.sanitizeEmail(loginInput?.email),
        error: error.message,
        stack: error.stack
      });
      
      throw new InternalServerErrorException('Login failed. Please try again later.');
    }
  }

  /**
   * User login with Google
   * Authenticates user using Google ID token
   */
  @Post('login/google')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'User login with Google',
    description: 'Authenticates a user using Google ID token from OAuth'
  })
  @ApiBody({ 
    type: GoogleLoginInput,
    description: 'Google authentication credentials'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Login successful',
    type: LoginResponse 
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Invalid or expired Google token' 
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid input format' 
  })
  async loginWithGoogle(@Body() loginInput: GoogleLoginInput): Promise<LoginResponse> {
    const requestId = uuidv4();
    this.logger.log(`[UsersController] [ReqID: ${requestId}] - User Google login attempt`);

    try {
      // Input validation
      if (!loginInput) {
        throw new BadRequestException('Google login input is required');
      }

      if (!loginInput.idToken || loginInput.idToken.trim() === '') {
        throw new BadRequestException('Google ID token is required');
      }

      // Basic token format validation
      if (loginInput.idToken.length < 100) {
        throw new BadRequestException('Invalid Google ID token format');
      }

      const result = await this.commandBus.execute(new LoginByGoogleCommand(loginInput));
      
      this.logger.log(`[UsersController] [ReqID: ${requestId}] - Google login successful`);
      
      return result;
    } catch (error) {
      // Re-throw known exceptions
      if (error instanceof BadRequestException) {
        throw error;
      }

      this.logger.error(`[UsersController] [ReqID: ${requestId}] - Google login failed`, {
        error: error.message,
        stack: error.stack
      });
      
      throw new InternalServerErrorException('Google login failed. Please try again later.');
    }
  }

  /**
   * Initiate user registration
   * Starts the registration process by sending OTP to user's email
   */
  @Post('register/initiate')
  @ApiOperation({ 
    summary: 'Initiate user registration',
    description: 'Starts user registration process by sending OTP verification code to email'
  })
  @ApiBody({ 
    type: UserRegisterInput,
    description: 'User registration information'
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Registration initiated successfully',
    type: RequestOtpResponse 
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid input or email already exists' 
  })
  async initiateRegistration(@Body() input: UserRegisterInput): Promise<RequestOtpResponse> {
    const requestId = uuidv4();
    this.logger.log(`[UsersController] [ReqID: ${requestId}] - Initiating user registration`, {
      email: this.sanitizeEmail(input?.email)
    });

    try {
      // Input validation
      if (!input) {
        throw new BadRequestException('Registration input is required');
      }

      if (!input.email || input.email.trim() === '') {
        throw new BadRequestException('Email is required');
      }

      if (!input.password || input.password.trim() === '') {
        throw new BadRequestException('Password is required');
      }

      // Email format validation
      if (!this.isValidEmail(input.email)) {
        throw new BadRequestException('Invalid email format');
      }

      // Password strength validation
      if (input.password.length < 8) {
        throw new BadRequestException('Password must be at least 8 characters long');
      }

      if (input.password.length > 128) {
        throw new BadRequestException('Password must be less than 128 characters long');
      }

      await this.commandBus.execute(new InitiateUserRegistrationCommand(input));
      
      this.logger.log(`[UsersController] [ReqID: ${requestId}] - Registration initiated successfully`, {
        email: this.sanitizeEmail(input.email)
      });
      
      return { success: true, message: 'OTP sent successfully' };
    } catch (error) {
      // Re-throw known exceptions
      if (error instanceof BadRequestException) {
        throw error;
      }

      this.logger.error(`[UsersController] [ReqID: ${requestId}] - Registration initiation failed`, {
        email: this.sanitizeEmail(input?.email),
        error: error.message,
        stack: error.stack
      });
      
      throw new InternalServerErrorException('Failed to initiate registration. Please try again later.');
    }
  }

  /**
   * Complete user registration with OTP
   * Finalizes registration by verifying the OTP sent to email
   */
  @Post('register/complete')
  @ApiOperation({ 
    summary: 'Complete user registration',
    description: 'Completes user registration by verifying OTP and creating user account'
  })
  @ApiBody({ 
    type: CompleteUserRegisterInput,
    description: 'Registration completion data with OTP'
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Registration completed successfully',
    type: LoginResponse 
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid OTP or registration data' 
  })
  async completeRegistration(@Body() input: CompleteUserRegisterInput): Promise<LoginResponse> {
    const requestId = uuidv4();
    this.logger.log(`[UsersController] [ReqID: ${requestId}] - Completing user registration`, {
      email: this.sanitizeEmail(input?.email)
    });

    try {
      // Input validation
      if (!input) {
        throw new BadRequestException('Registration completion input is required');
      }

      if (!input.email || input.email.trim() === '') {
        throw new BadRequestException('Email is required');
      }

      if (!input.otp || input.otp.trim() === '') {
        throw new BadRequestException('OTP is required');
      }

      // Email format validation
      if (!this.isValidEmail(input.email)) {
        throw new BadRequestException('Invalid email format');
      }

      // OTP format validation
      if (!/^\d{6}$/.test(input.otp)) {
        throw new BadRequestException('OTP must be exactly 6 digits');
      }

      const result = await this.commandBus.execute(new CompleteUserRegistrationCommand(input));
      
      this.logger.log(`[UsersController] [ReqID: ${requestId}] - Registration completed successfully`, {
        email: this.sanitizeEmail(input.email)
      });
      
      return result;
    } catch (error) {
      // Re-throw known exceptions
      if (error instanceof BadRequestException) {
        throw error;
      }

      this.logger.error(`[UsersController] [ReqID: ${requestId}] - Registration completion failed`, {
        email: this.sanitizeEmail(input?.email),
        error: error.message,
        stack: error.stack
      });
      
      throw new InternalServerErrorException('Failed to complete registration. Please try again later.');
    }
  }

  /**
   * Request password reset
   * Initiates password reset process by sending reset link to email
   */
  @Post('password/reset/request')
  @ApiOperation({ 
    summary: 'Request password reset',
    description: 'Initiates password reset process by sending reset instructions to user email'
  })
  @ApiBody({ 
    type: RequestPasswordResetInput,
    description: 'Password reset request information'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Password reset request processed successfully',
    type: RequestPasswordResetResponse 
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid email format' 
  })
  async requestPasswordReset(@Body() input: RequestPasswordResetInput): Promise<RequestPasswordResetResponse> {
    const requestId = uuidv4();
    this.logger.log(`[UsersController] [ReqID: ${requestId}] - Requesting password reset`, {
      email: this.sanitizeEmail(input?.email)
    });

    try {
      // Input validation
      if (!input) {
        throw new BadRequestException('Password reset request input is required');
      }

      if (!input.email || input.email.trim() === '') {
        throw new BadRequestException('Email is required');
      }

      // Email format validation
      if (!this.isValidEmail(input.email)) {
        throw new BadRequestException('Invalid email format');
      }

      await this.commandBus.execute(new RequestPasswordResetCommand(input));
      
      this.logger.log(`[UsersController] [ReqID: ${requestId}] - Password reset request processed`, {
        email: this.sanitizeEmail(input.email)
      });
      
      return { success: true, message: 'If email exists, reset instructions will be sent' };
    } catch (error) {
      // Re-throw known exceptions
      if (error instanceof BadRequestException) {
        throw error;
      }

      this.logger.error(`[UsersController] [ReqID: ${requestId}] - Password reset request failed`, {
        email: this.sanitizeEmail(input?.email),
        error: error.message,
        stack: error.stack
      });
      
      throw new InternalServerErrorException('Failed to process password reset request. Please try again later.');
    }
  }

  /**
   * Verify password reset token
   * Verifies the validity of a password reset token
   */
  @Post('password/reset/verify')
  @ApiOperation({ 
    summary: 'Verify password reset token',
    description: 'Verifies the validity of a password reset token before setting new password'
  })
  @ApiBody({ 
    type: VerifyPasswordResetInput,
    description: 'Password reset verification information'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Password reset token verified successfully',
    type: VerifyPasswordResetResponse 
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid or expired reset token' 
  })
  async verifyPasswordReset(@Body() input: VerifyPasswordResetInput): Promise<VerifyPasswordResetResponse> {
    const requestId = uuidv4();
    this.logger.log(`[UsersController] [ReqID: ${requestId}] - Verifying password reset`, {
      email: this.sanitizeEmail(input?.email)
    });

    try {
      // Input validation
      if (!input) {
        throw new BadRequestException('Password reset verification input is required');
      }

      if (!input.email || input.email.trim() === '') {
        throw new BadRequestException('Email is required');
      }

      // Email format validation
      if (!this.isValidEmail(input.email)) {
        throw new BadRequestException('Invalid email format');
      }

      const result = await this.commandBus.execute(new VerifyPasswordResetCommand(input));
      
      this.logger.log(`[UsersController] [ReqID: ${requestId}] - Password reset verified successfully`, {
        email: this.sanitizeEmail(input.email)
      });
      
      return result;
    } catch (error) {
      // Re-throw known exceptions
      if (error instanceof BadRequestException) {
        throw error;
      }

      this.logger.error(`[UsersController] [ReqID: ${requestId}] - Password reset verification failed`, {
        email: this.sanitizeEmail(input?.email),
        error: error.message,
        stack: error.stack
      });
      
      throw new InternalServerErrorException('Failed to verify password reset token. Please try again later.');
    }
  }

  /**
   * Confirm new password after reset
   * Sets new password after successful verification of reset token
   */
  @Put('password/reset/confirm')
  @ApiOperation({ 
    summary: 'Confirm new password after reset',
    description: 'Sets a new password after successful verification of the reset token'
  })
  @ApiBody({ 
    type: ConfirmPasswordResetInput,
    description: 'New password confirmation data'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Password reset completed successfully',
    type: LoginResponse 
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid token or password confirmation' 
  })
  async confirmPasswordReset(@Body() input: ConfirmPasswordResetInput): Promise<LoginResponse> {
    const requestId = uuidv4();
    this.logger.log(`[UsersController] [ReqID: ${requestId}] - Confirming new password`, {
      email: this.sanitizeEmail(input?.email)
    });

    try {
      // Input validation
      if (!input) {
        throw new BadRequestException('Password reset confirmation input is required');
      }

      if (!input.email || input.email.trim() === '') {
        throw new BadRequestException('Email is required');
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

      // Email format validation
      if (!this.isValidEmail(input.email)) {
        throw new BadRequestException('Invalid email format');
      }

      // Password strength validation
      if (input.newPassword.length < 8) {
        throw new BadRequestException('New password must be at least 8 characters long');
      }

      if (input.newPassword.length > 128) {
        throw new BadRequestException('New password must be less than 128 characters long');
      }

      // Password match validation
      if (input.newPassword !== input.confirmPassword) {
        throw new BadRequestException('New password and confirmation do not match');
      }

      // Token format validation
      if (input.resetToken.length < 10) {
        throw new BadRequestException('Invalid reset token format');
      }

      const result = await this.commandBus.execute(new ConfirmNewPasswordCommand(input));
      
      this.logger.log(`[UsersController] [ReqID: ${requestId}] - Password reset confirmation successful`, {
        email: this.sanitizeEmail(input.email)
      });
      
      return result;
    } catch (error) {
      // Re-throw known exceptions
      if (error instanceof BadRequestException) {
        throw error;
      }

      this.logger.error(`[UsersController] [ReqID: ${requestId}] - Password reset confirmation failed`, {
        email: this.sanitizeEmail(input?.email),
        error: error.message,
        stack: error.stack
      });
      
      throw new InternalServerErrorException('Failed to confirm new password. Please try again later.');
    }
  }

  /**
   * Validate email format using regex
   * @param email Email string to validate
   * @returns True if email format is valid
   */
  private isValidEmail(email: string): boolean {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  }

  /**
   * Sanitize email for logging (hide partial email for privacy)
   * @param email Email to sanitize
   * @returns Sanitized email string
   */
  private sanitizeEmail(email: string): string {
    if (!email) return 'unknown';
    return email.replace(/(.{2}).*(@.*)/, '$1***$2');
  }
}

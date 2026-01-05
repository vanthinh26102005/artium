import { BadRequestException, NotFoundException, UseGuards } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CurrentUser, GoogleAuthGuard, JwtAuthGuard } from '@app/auth';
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
import {
  CompleteUserRegisterInput,
  ConfirmPasswordResetInput,
  EmailLoginInput,
  GoogleLoginInput,
  LoginResponse,
  RequestOtpResponse,
  RequestPasswordResetInput,
  RequestPasswordResetResponse,
  User,
  UserPayload,
  UserRegisterInput,
  VerifyPasswordResetInput,
  VerifyPasswordResetResponse,
} from '../../domain';

@Resolver(() => UserPayload)
export class UsersResolver {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  /**
   * Retrieves the profile of the currently authenticated user.
   * @param user The authenticated user's payload, injected by the CurrentUser decorator.
   * @returns The user's profile information.
   */
  @Query(() => UserPayload, { name: 'me' })
  @UseGuards(JwtAuthGuard)
  me(@CurrentUser() user: UserPayload): UserPayload {
    return user;
  }

  /**
   * Finds a user by their unique ID.
   * @param userId The ID of the user to find.
   * @returns The user's profile information, or throws a NotFoundException if the user is not found.
   */
  @Query(() => UserPayload, { name: 'findById', nullable: true })
  async findById(
    @Args('userId', { type: () => String }) userId: string,
  ): Promise<UserPayload | undefined> {
    try {
      const user = await this.queryBus.execute(new GetUserByIdQuery(userId));
      if (!user) throw new NotFoundException(`User not found for userId: ${userId}`);
      return user;
    } catch (error) {
      throw new NotFoundException(`Failed to retrieve user: ${error.message}`);
    }
  }

  // Authentication Mutations
  /**
   * Authenticates a user with their email and password.
   * @param loginInput The email and password of the user.
   * @returns A LoginResponse containing the access and refresh tokens.
   */
  @Mutation(() => LoginResponse)
  async loginByEmail(@Args('loginInput') loginInput: EmailLoginInput): Promise<LoginResponse> {
    try {
      return await this.commandBus.execute(new LoginByEmailCommand(loginInput));
    } catch (error) {
      throw new BadRequestException(`Login failed: ${error.message}`);
    }
  }

  /**
   * Authenticates a user with their Google account.
   * @param user The user's Google profile information, obtained from the GoogleAuthGuard.
   * @returns A LoginResponse containing the access and refresh tokens.
   */
  @UseGuards(GoogleAuthGuard)
  @Mutation(() => LoginResponse)
  async loginWithGoogle(@CurrentUser() user: GoogleLoginInput): Promise<LoginResponse> {
    try {
      return await this.commandBus.execute(new LoginByGoogleCommand(user));
    } catch (error) {
      throw new BadRequestException(`Google login failed: ${error.message}`);
    }
  }

  // Email Registration Mutations
  /**
   * Initiates the user registration process by sending an OTP to the user's email.
   * @param input The user's registration information (e.g., email, password).
   * @returns A response indicating whether the OTP was sent successfully.
   */
  @Mutation(() => RequestOtpResponse)
  async initiateUserRegistration(@Args('input') input: UserRegisterInput): Promise<RequestOtpResponse> {
    try {
      await this.commandBus.execute(new InitiateUserRegistrationCommand(input));
      return { success: true, message: 'OTP sent successfully' };
    } catch (error) {
      throw new BadRequestException(`Registration initiation failed: ${error.message}`);
    }
  }

  /**
   * Completes the email registration process by verifying the OTP and creating the user.
   * @param input The user's registration information, including the OTP.
   * @returns A LoginResponse containing the access and refresh tokens.
   */
  @Mutation(() => LoginResponse)
  async completeEmailRegistration(@Args('input') input: CompleteUserRegisterInput): Promise<LoginResponse> {
    try {
      return await this.commandBus.execute(new CompleteUserRegistrationCommand(input));
    } catch (error) {
      throw new BadRequestException(`Registration completion failed: ${error.message}`);
    }
  }

  // Password Reset Mutations
  /**
   * Initiates the password reset process by sending a reset link to the user's email.
   * @param input The user's email address.
   * @returns A response indicating whether the reset instructions were sent.
   */
  @Mutation(() => RequestPasswordResetResponse)
  async requestPasswordReset(@Args('input') input: RequestPasswordResetInput): Promise<RequestPasswordResetResponse> {
    try {
      await this.commandBus.execute(new RequestPasswordResetCommand(input));
      return { success: true, message: 'If email exists, reset instructions will be sent' };
    } catch (error) {
      throw new BadRequestException(`Password reset request failed: ${error.message}`);
    }
  }

  /**
   * Verifies the password reset token.
   * @param input The password reset token.
   * @returns A response indicating whether the token is valid.
   */
  @Mutation(() => VerifyPasswordResetResponse)
  async verifyPasswordReset(@Args('input') input: VerifyPasswordResetInput): Promise<VerifyPasswordResetResponse> {
    try {
      return await this.commandBus.execute(new VerifyPasswordResetCommand(input));
    } catch (error) {
      throw new BadRequestException(`Password reset verification failed: ${error.message}`);
    }
  }

  /**
   * Confirms a new password for the user after a password reset.
   * @param input The new password and the reset token.
   * @returns A LoginResponse containing the access and refresh tokens.
   */
  @Mutation(() => LoginResponse)
  async confirmNewPassword(@Args('input') input: ConfirmPasswordResetInput): Promise<LoginResponse> {
    try {
      return await this.commandBus.execute(new ConfirmNewPasswordCommand(input));
    } catch (error) {
      throw new BadRequestException(`Password confirmation failed: ${error.message}`);
    }
  }
}
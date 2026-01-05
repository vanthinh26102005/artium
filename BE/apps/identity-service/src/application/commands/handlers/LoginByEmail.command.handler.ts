import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UnauthorizedException, Logger, BadRequestException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { Inject } from '@nestjs/common';
import {
  IUserRepository,
  LoginResponse,
  TokenService,
} from 'apps/identity-service/src/domain';
import { LoginByEmailCommand } from '../LoginByEmail.command';

@CommandHandler(LoginByEmailCommand)
export class LoginByEmailHandler implements ICommandHandler<LoginByEmailCommand, LoginResponse> {
  private readonly logger = new Logger(LoginByEmailHandler.name);

  constructor(
    @Inject(IUserRepository) private readonly userRepository: IUserRepository,
    private readonly tokenService: TokenService,
  ) {}

  async execute(command: LoginByEmailCommand): Promise<LoginResponse> {
    try {
      const { email, password } = command.loginInput;

      // Validate input
      if (!email || !password) {
        throw new BadRequestException('Email and password are required');
      }

      this.logger.debug(`Attempting login for email: ${email}`);

      // Find user by email
      const user = await this.userRepository.findByEmail(email);
      if (!user || !user.password) {
        this.logger.warn(`Login failed for email: ${email} - User not found or missing password`);
        throw new UnauthorizedException('Invalid credentials');
      }

      // Verify password
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        this.logger.warn(`Login failed for email: ${email} - Invalid password`);
        throw new UnauthorizedException('Invalid credentials');
      }

      // Generate token pair
      const tokenPair = await this.tokenService.generateTokenPair(user);

      // Update last login timestamp
      await this.userRepository.updateLastLogin(user.id, new Date());

      this.logger.log(`Login successful for userId: ${user.id}`);
      return { user, ...tokenPair };
    } catch (error) {
      this.logger.error(`Login failed: ${error.message}`, error.stack);
      
      // Re-throw specific errors
      if (error instanceof UnauthorizedException || error instanceof BadRequestException) {
        throw error;
      }
      
      // Log unexpected errors and throw generic message
      throw new BadRequestException('Authentication failed');
    }
  }
}

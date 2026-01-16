import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  UnauthorizedException,
  Logger,
  BadRequestException,
  HttpException,
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { Inject } from '@nestjs/common';
import {
  IUserRepository,
  LoginResponse,
  TokenService,
} from 'apps/identity-service/src/domain';
import { LoginByEmailCommand } from '../LoginByEmail.command';

@CommandHandler(LoginByEmailCommand)
export class LoginByEmailHandler implements ICommandHandler<
  LoginByEmailCommand,
  LoginResponse
> {
  private readonly logger = new Logger(LoginByEmailHandler.name);

  constructor(
    @Inject(IUserRepository) private readonly userRepository: IUserRepository,
    private readonly tokenService: TokenService,
  ) {}

  async execute(command: LoginByEmailCommand): Promise<LoginResponse> {
    try {
      const { email, password } = command.loginInput;

      if (!email || !password) {
        throw new BadRequestException('Email and password are required');
      }

      this.logger.debug(`Attempting login for email: ${email}`);

      const user = await this.userRepository.findByEmail(email);
      if (!user || !user.password) {
        this.logger.warn(
          `Login failed for email: ${email} - User not found or missing password`,
        );
        throw new UnauthorizedException('Invalid credentials');
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        this.logger.warn(`Login failed for email: ${email} - Invalid password`);
        throw new UnauthorizedException('Invalid credentials');
      }

      const tokenPair = await this.tokenService.generateTokenPair(user);

      await this.userRepository.updateLastLogin(user.id, new Date());

      this.logger.log(`Login successful for userId: ${user.id}`);
      return { user, ...tokenPair };
    } catch (error) {
      this.logger.error(`Login failed: ${error.message}`, error.stack);

      if (error instanceof HttpException) {
        throw error;
      }

      throw new BadRequestException('Authentication failed');
    }
  }
}

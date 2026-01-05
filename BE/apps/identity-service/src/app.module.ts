import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { CacheModule } from '@nestjs/cache-manager';
import { Logger, Module, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CqrsModule } from '@nestjs/cqrs';
import { GraphQLModule } from '@nestjs/graphql';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as redisStore from 'cache-manager-redis-store';
import { OAuth2Client } from 'google-auth-library';
import { OutboxEntity, OutboxModule } from 'libs/outbox';
import { join } from 'path';
import { IRefreshTokenRepository, ISellerProfileRepository, IUserRepository, OtpService, RefreshToken, RegistrationService, SellerProfile, SellerWebsite, TokenService, User } from './domain';
import { RefreshTokenRepository, SellerProfileRepository, UserRepository } from './infrastructure';
import {
  CompleteUserRegistrationHandler,
  ConfirmNewPasswordHandler,
  CreateSellerProfileHandler,
  DeleteSellerProfileHandler,
  GetFeaturedSellerProfilesHandler,
  GetSellerProfileByIdHandler,
  GetSellerProfileBySlugHandler,
  GetSellerProfileByUserIdHandler,
  GetUserByIdHandler,
  InitiateUserRegistrationHandler,
  ListSellerProfilesHandler,
  LoginByEmailHandler,
  LoginByGoogleHandler,
  RequestPasswordResetHandler,
  UpdatePaymentOnboardingHandler,
  UpdateProfileVisibilityHandler,
  UpdateSellerProfileHandler,
  UpdateVerificationStatusHandler,
  VerifyPasswordResetHandler
} from './application';
import { HealthController, SellerProfilesController, SellerProfilesResolver, UsersController, UsersResolver } from './presentation';
import { ITransactionService, TransactionService } from '@app/common';
import { SeederModule } from './db/seeder.module';
import { SeederService } from './db/seeder.service';

export const CommandHandlers = [
  InitiateUserRegistrationHandler,
  CompleteUserRegistrationHandler,

  LoginByEmailHandler,
  LoginByGoogleHandler,

  ConfirmNewPasswordHandler,
  RequestPasswordResetHandler,
  VerifyPasswordResetHandler,

  CreateSellerProfileHandler,
  UpdateSellerProfileHandler,
  DeleteSellerProfileHandler,
  UpdateVerificationStatusHandler,
  UpdateProfileVisibilityHandler,
  UpdatePaymentOnboardingHandler,
];

export const QueryHandlers = [
  GetUserByIdHandler,

  GetSellerProfileByIdHandler,
  GetSellerProfileByUserIdHandler,
  GetSellerProfileBySlugHandler,
  ListSellerProfilesHandler,
  GetFeaturedSellerProfilesHandler,
];

export const Repositories = [
  { provide: IUserRepository, useClass: UserRepository },
  { provide: IRefreshTokenRepository, useClass: RefreshTokenRepository },
  { provide: ISellerProfileRepository, useClass: SellerProfileRepository },
];
export const InfrastructureServices = [
  OtpService,
  TokenService,
  RegistrationService
];
export const Resolvers = [
  UsersResolver,
  SellerProfilesResolver
];
export const Controllers = [
  UsersController,
  SellerProfilesController,
  HealthController
];
export const Strategies = [

];
export const Services = [
    { provide: ITransactionService, useClass: TransactionService },
];

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: './apps/identity-service/.env.local',
    }),

    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'apps/identity-service/schema.gql'),
      sortSchema: true,
      path: '/graphql',
      playground: true,
    }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST'),
        port: +(configService.get<number>('DB_PORT') as number),
        username: configService.get<string>('DB_USER'),
        password: configService.get<string>('DB_PASS'),
        database: configService.get<string>('DB_NAME'),
        entities: [User, RefreshToken, SellerProfile, SellerWebsite, OutboxEntity],
        synchronize: true,
      }),
    }),
    TypeOrmModule.forFeature([User, RefreshToken, SellerProfile, SellerWebsite, OutboxEntity]),

    CacheModule.registerAsync({
      isGlobal: true,
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => {
        const host = configService.get<string>('REDIS_HOST');
        const port = configService.get<number>('REDIS_PORT');

        const logger = new Logger('RedisCache');

        logger.log(`[Redis] Configuring Redis cache with host: ${host}, port: ${port}`);

        try {
          const cacheConfig = {
            store: redisStore,
            host,
            port,
          };
          logger.log(`[Redis] Redis cache configuration successfully prepared`);
          return cacheConfig;
        } catch (error) {
          logger.error(`[Redis] Failed to configure Redis cache: ${error.message}`, error.stack);
          throw error;
        }
      },
    }),

    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: configService.get<string>('JWT_EXPIRES_IN', '1d') as any },
      }),
    }),

    OutboxModule,

    CqrsModule,
    SeederModule,
  ],
  controllers: [
    ...Controllers,
  ],
  providers: [
    ...CommandHandlers,
    ...QueryHandlers,
    ...Repositories,
    ...InfrastructureServices,
    ...Resolvers,
    ...Strategies,
    ...Services,
    {
      provide: 'GOOGLE_OAUTH2_CLIENT',
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        return new OAuth2Client({
          clientId: configService.get<string>('GOOGLE_CLIENT_ID'),
          clientSecret: configService.get<string>('GOOGLE_CLIENT_SECRET'),
        });
      },
    },
  ],
  exports: [ConfigModule],
})
export class IdentityServiceModule implements OnApplicationBootstrap {
  constructor(private readonly seederService: SeederService) {}

  async onApplicationBootstrap() {
    await this.seederService.seed();
  }
}

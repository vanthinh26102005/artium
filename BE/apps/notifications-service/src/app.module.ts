import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { Module, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CqrsModule } from '@nestjs/cqrs';
import { GraphQLModule } from '@nestjs/graphql';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GraphQLJSONObject, ITransactionService, TransactionService } from '@app/common';
import { OutboxEntity, OutboxModule } from 'libs/outbox';
import { join } from 'path';
import { CreateNotificationHistoryHandler, GetNotificationHistoryHandler, ListNotificationHistoriesHandler, SendEmailEventHandler, UpdateNotificationHistoryHandler } from './application';
import { INotificationHistoryRepository, NotificationHistory } from './domain';
import { NotificationHistoryRepository } from './infrastructure';
import { HealthController, NotificationHistoryController, NotificationHistoryResolver } from './presentation';
import { MailerModule } from '@nestjs-modules/mailer';
import { SeederModule } from './db/seeder.module';
import { SeederService } from './db/seeder.service';

export const CommandHandlers = [
  CreateNotificationHistoryHandler,
  UpdateNotificationHistoryHandler, 

  SendEmailEventHandler,
];

export const QueryHandlers = [
  GetNotificationHistoryHandler,
  ListNotificationHistoriesHandler
];

export const Repositories = [
  { provide: INotificationHistoryRepository, useClass: NotificationHistoryRepository }
];
export const InfrastructureServices = [

];
export const Resolvers = [
  NotificationHistoryResolver
];
export const Controllers = [
  HealthController,
  NotificationHistoryController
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
      envFilePath: './apps/notifications-service/.env.local',
    }),

    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'apps/notifications-service/schema.gql'),
      sortSchema: true,
      path: '/graphql',
      playground: true,
      resolvers: { JSONObject: GraphQLJSONObject },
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
        entities: [ NotificationHistory, OutboxEntity],
        synchronize: true,
      }),
    }),
    TypeOrmModule.forFeature([ NotificationHistory, OutboxEntity]),

    MailerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const smtpUser = configService.get<string>('SMTP_USER');
        const smtpPass = configService.get<string>('SMTP_PASS');
        const requiresAuth = smtpUser && smtpPass && smtpUser.trim() !== '' && smtpPass.trim() !== '';

        return {
          transport: {
            host: configService.get<string>('SMTP_HOST'),
            port: configService.get<number>('SMTP_PORT'),
            secure: false,
            ...(requiresAuth && {
              auth: {
                user: smtpUser,
                pass: smtpPass,
              },
            }),
          },
          defaults: {
            from: `"Artium" <${configService.get<string>('SMTP_FROM')}>`,
          },
          template: {
            dir: join(process.cwd(), 'apps/notifications-service/src/templates'),
            adapter: new HandlebarsAdapter(),
            options: {
              strict: false,
            },
          },
        };
      },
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
  ],
  exports: [ConfigModule],
})
export class NotificationsServiceModule implements OnApplicationBootstrap {
  constructor(private readonly seederService: SeederService) {}

  async onApplicationBootstrap() {
    await this.seederService.seed();
  }
}

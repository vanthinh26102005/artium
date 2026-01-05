import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CqrsModule } from '@nestjs/cqrs';
import { GraphQLModule } from '@nestjs/graphql';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ITransactionService, TransactionService } from '@app/common';
import { OutboxEntity, OutboxModule } from 'libs/outbox';
import { join } from 'path';

// -- Domain Entities --
import {
  Invoice,
  InvoiceItem,
  PaymentMethod,
  PaymentTransaction,
  Payout,
} from './domain/entities';

// -- Repository Interfaces --
import {
  IInvoiceRepository,
  IInvoiceItemRepository,
  IPaymentMethodRepository,
  IPaymentTransactionRepository,
  IPayoutRepository,
} from './domain/interfaces';

// -- Infrastructure Repositories --
import {
  InvoiceRepository,
  InvoiceItemRepository,
  PaymentMethodRepository,
  PaymentTransactionRepository,
  PayoutRepository,
} from './infrastructure/repositories';

// -- Application Handlers --
import {
  // Invoice Command Handlers
  CreateInvoiceHandler,
  UpdateInvoiceHandler,
  CancelInvoiceHandler,
  MarkInvoiceAsPaidHandler,
  // Payment Command Handlers
  CreatePaymentHandler,
  ProcessRefundHandler,
  SavePaymentMethodHandler,
  // Payout Command Handlers
  CreatePayoutHandler,
  ProcessPayoutHandler,
  // Invoice Query Handlers
  GetInvoiceHandler,
  GetInvoicesBySellerHandler,
  GetInvoicesByCollectorHandler,
  // Payment Query Handlers
  GetPaymentTransactionHandler,
  GetPaymentMethodsHandler,
  GetTransactionsByUserHandler,
  // Payout Query Handlers
  GetPayoutHandler,
  GetPayoutsBySellerHandler,
} from './application';

// -- Presentation --
import {
  InvoicesResolver,
  PaymentsResolver,
  PayoutsResolver,
  HealthController,
} from './presentation';

// ------------------------------------------------------------
// Command Handlers
// ------------------------------------------------------------
export const CommandHandlers = [
  // Invoice commands
  CreateInvoiceHandler,
  UpdateInvoiceHandler,
  CancelInvoiceHandler,
  MarkInvoiceAsPaidHandler,
  // Payment commands
  CreatePaymentHandler,
  ProcessRefundHandler,
  SavePaymentMethodHandler,
  // Payout commands
  CreatePayoutHandler,
  ProcessPayoutHandler,
];

// ------------------------------------------------------------
// Query Handlers
// ------------------------------------------------------------
export const QueryHandlers = [
  // Invoice queries
  GetInvoiceHandler,
  GetInvoicesBySellerHandler,
  GetInvoicesByCollectorHandler,
  // Payment queries
  GetPaymentTransactionHandler,
  GetPaymentMethodsHandler,
  GetTransactionsByUserHandler,
  // Payout queries
  GetPayoutHandler,
  GetPayoutsBySellerHandler,
];

// ------------------------------------------------------------
// Repositories
// ------------------------------------------------------------
export const Repositories = [
  { provide: IInvoiceRepository, useClass: InvoiceRepository },
  { provide: IInvoiceItemRepository, useClass: InvoiceItemRepository },
  { provide: IPaymentMethodRepository, useClass: PaymentMethodRepository },
  {
    provide: IPaymentTransactionRepository,
    useClass: PaymentTransactionRepository,
  },
  { provide: IPayoutRepository, useClass: PayoutRepository },
];

// ------------------------------------------------------------
// Services
// ------------------------------------------------------------
export const Services = [
  { provide: ITransactionService, useClass: TransactionService },
];

// ------------------------------------------------------------
// Resolvers
// ------------------------------------------------------------
export const Resolvers = [
  InvoicesResolver,
  PaymentsResolver,
  PayoutsResolver,
];

// ------------------------------------------------------------
// Controllers
// ------------------------------------------------------------
export const Controllers = [HealthController];

@Module({
  imports: [
    // -- Config --
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: './apps/payments-service/.env.local',
    }),

    // -- GraphQL setup --
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'apps/payments-service/schema.gql'),
      sortSchema: true,
      path: '/graphql',
      playground: true,
    }),

    // -- TypeORM setup --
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
        entities: [
          Invoice,
          InvoiceItem,
          PaymentMethod,
          PaymentTransaction,
          Payout,
          OutboxEntity,
        ],
        synchronize: true,
      }),
    }),

    // -- Register repositories/entities --
    TypeOrmModule.forFeature([
      Invoice,
      InvoiceItem,
      PaymentMethod,
      PaymentTransaction,
      Payout,
      OutboxEntity,
    ]),

    OutboxModule,
    CqrsModule,
  ],
  controllers: [...Controllers],
  providers: [
    ...CommandHandlers,
    ...QueryHandlers,
    ...Repositories,
    ...Resolvers,
    ...Services,
  ],
  exports: [ConfigModule],
})
export class PaymentsServiceModule {}

import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CqrsModule } from '@nestjs/cqrs';
import { GraphQLModule } from '@nestjs/graphql';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ITransactionService, TransactionService } from '@app/common';
import { OutboxEntity, OutboxModule } from 'libs/outbox';
import { join } from 'path';

import {
  Invoice,
  InvoiceItem,
  PaymentMethod,
  PaymentTransaction,
  Payout,
} from './domain/entities';

import {
  IInvoiceRepository,
  IInvoiceItemRepository,
  IPaymentMethodRepository,
  IPaymentTransactionRepository,
  IPayoutRepository,
} from './domain/interfaces';

import {
  InvoiceRepository,
  InvoiceItemRepository,
  PaymentMethodRepository,
  PaymentTransactionRepository,
  PayoutRepository,
} from './infrastructure/repositories';

import {
  CreateInvoiceHandler,
  UpdateInvoiceHandler,
  CancelInvoiceHandler,
  MarkInvoiceAsPaidHandler,

  CreatePaymentHandler,
  ProcessRefundHandler,
  SavePaymentMethodHandler,

  CreatePayoutHandler,
  ProcessPayoutHandler,

  GetInvoiceHandler,
  GetInvoicesBySellerHandler,
  GetInvoicesByCollectorHandler,

  GetPaymentTransactionHandler,
  GetPaymentMethodsHandler,
  GetTransactionsByUserHandler,

  GetPayoutHandler,
  GetPayoutsBySellerHandler,
} from './application';

import {
  CreateStripePaymentIntentHandler,
  ConfirmStripePaymentIntentHandler,
  CreateStripeCustomerHandler,
  CreateStripeRefundHandler,
  AttachStripePaymentMethodHandler,
} from './application/commands/stripe';

import { StripeService } from './infrastructure/services/stripe.service';

import {
  InvoicesResolver,
  PaymentsResolver,
  PayoutsResolver,
  HealthController,
} from './presentation';

import {
  StripeController,
  StripeWebhookController,
} from './presentation/http/controllers';

import { PaymentsMicroserviceController } from './presentation/microservice';

export const CommandHandlers = [
  CreateInvoiceHandler,
  UpdateInvoiceHandler,
  CancelInvoiceHandler,
  MarkInvoiceAsPaidHandler,

  CreatePaymentHandler,
  ProcessRefundHandler,
  SavePaymentMethodHandler,

  CreatePayoutHandler,
  ProcessPayoutHandler,

  CreateStripePaymentIntentHandler,
  ConfirmStripePaymentIntentHandler,
  CreateStripeCustomerHandler,
  CreateStripeRefundHandler,
  AttachStripePaymentMethodHandler,
];

export const QueryHandlers = [
  GetInvoiceHandler,
  GetInvoicesBySellerHandler,
  GetInvoicesByCollectorHandler,

  GetPaymentTransactionHandler,
  GetPaymentMethodsHandler,
  GetTransactionsByUserHandler,

  GetPayoutHandler,
  GetPayoutsBySellerHandler,
];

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

export const Services = [
  { provide: ITransactionService, useClass: TransactionService },
  StripeService,
  {
    provide: 'STRIPE_API_KEY',
    useFactory: async (configService: ConfigService) => configService.get('STRIPE_API_KEY'),
    inject: [ConfigService],
  },
];

export const Controllers = [
  HealthController,
  StripeController,
  StripeWebhookController,
  PaymentsMicroserviceController,
];

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: './apps/payments-service/.env.local',
    }),

    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'apps/payments-service/schema.gql'),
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
    ...Services,
  ],
  exports: [ConfigModule],
})
export class PaymentsServiceModule { }

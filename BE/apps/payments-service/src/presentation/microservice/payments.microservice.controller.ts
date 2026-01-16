import {
  Controller,
  Logger,
  BadRequestException,
  NotFoundException,
  InternalServerErrorException,
  HttpException,
} from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { v4 as uuidv4 } from 'uuid';
import {
  CreateStripePaymentIntentCommand,
  GetPaymentTransactionQuery,
  GetTransactionsByUserQuery,
} from '../../application';
import { StripeWebhookDto, GetTransactionsDto } from '@app/common';
import { CreatePaymentIntentDTO } from '../../domain/dtos/stripe';

@Controller()
export class PaymentsMicroserviceController {
  private readonly logger = new Logger(PaymentsMicroserviceController.name);

  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @MessagePattern({ cmd: 'create_payment_intent' })
  async createPaymentIntent(@Payload() data: CreatePaymentIntentDTO) {
    const requestId = uuidv4();
    this.logger.log(
      `[PaymentsMicroserviceController] [ReqID: ${requestId}] - Creating payment intent`,
      {
        amount: data?.amount || '[no amount]',
        currency: data?.currency || '[no currency]',
        userId: data?.userId || '[no user]',
      },
    );

    try {
      if (!data) {
        throw new BadRequestException('Payment intent data is required');
      }

      if (!data.amount || typeof data.amount !== 'number') {
        throw new BadRequestException(
          'Amount is required and must be a number',
        );
      }

      if (data.amount <= 0) {
        throw new BadRequestException('Amount must be greater than 0');
      }

      if (data.amount > 99999999) {
        throw new BadRequestException('Amount cannot exceed 99,999,999');
      }

      if (!data.currency || data.currency.trim() === '') {
        throw new BadRequestException('Currency is required');
      }

      if (data.currency.length !== 3) {
        throw new BadRequestException(
          'Currency must be a 3-letter ISO code (e.g., USD, EUR)',
        );
      }

      if (!data.userId || data.userId.trim() === '') {
        throw new BadRequestException('User ID is required');
      }

      if (data.userId.length < 10) {
        throw new BadRequestException('Invalid user ID format');
      }

      const result = await this.commandBus.execute(
        new CreateStripePaymentIntentCommand(data),
      );

      this.logger.log(
        `[PaymentsMicroserviceController] [ReqID: ${requestId}] - Payment intent created successfully`,
        {
          paymentIntentId: result?.id || '[no ID]',
          amount: data.amount,
          currency: data.currency,
        },
      );
      return result;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        `[PaymentsMicroserviceController] [ReqID: ${requestId}] - Unexpected error creating payment intent`,
        {
          amount: data?.amount,
          currency: data?.currency,
          error: error.message,
          stack: error.stack,
        },
      );
      throw new InternalServerErrorException(
        'Failed to create payment intent. Please try again later.',
      );
    }
  }

  @MessagePattern({ cmd: 'stripe_webhook' })
  async handleStripeWebhook(
    @Payload() data: StripeWebhookDto,
  ): Promise<{ received: boolean }> {
    const requestId = uuidv4();
    this.logger.log(
      `[PaymentsMicroserviceController] [ReqID: ${requestId}] - Handling Stripe webhook`,
    );

    try {
      if (!data) {
        throw new BadRequestException('Webhook data is required');
      }

      if (
        !data.signature ||
        (typeof data.signature === 'string' && data.signature.trim() === '')
      ) {
        throw new BadRequestException('Webhook signature is required');
      }

      if (!data.body) {
        throw new BadRequestException('Webhook body is required');
      }

      // Webhook handling logic - this would need to be implemented
      // based on your existing webhook controller logic

      this.logger.log(
        `[PaymentsMicroserviceController] [ReqID: ${requestId}] - Stripe webhook handled successfully`,
      );
      return { received: true };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        `[PaymentsMicroserviceController] [ReqID: ${requestId}] - Unexpected error handling Stripe webhook`,
        {
          error: error.message,
          stack: error.stack,
        },
      );
      throw new InternalServerErrorException(
        'Failed to handle webhook. Please try again later.',
      );
    }
  }

  @MessagePattern({ cmd: 'get_transactions' })
  async getTransactions(@Payload() data: GetTransactionsDto) {
    const requestId = uuidv4();
    this.logger.log(
      `[PaymentsMicroserviceController] [ReqID: ${requestId}] - Getting transactions`,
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

      const result = await this.queryBus.execute(
        new GetTransactionsByUserQuery(data.userId),
      );

      this.logger.log(
        `[PaymentsMicroserviceController] [ReqID: ${requestId}] - Transactions retrieved successfully`,
        {
          userId: data.userId,
          count: result?.length || 0,
        },
      );
      return result;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        `[PaymentsMicroserviceController] [ReqID: ${requestId}] - Unexpected error getting transactions`,
        {
          userId: data?.userId,
          error: error.message,
          stack: error.stack,
        },
      );
      throw new InternalServerErrorException(
        'Failed to retrieve transactions. Please try again later.',
      );
    }
  }

  @MessagePattern({ cmd: 'get_transaction_by_id' })
  async getTransactionById(@Payload() data: { id: string }) {
    const requestId = uuidv4();
    this.logger.log(
      `[PaymentsMicroserviceController] [ReqID: ${requestId}] - Getting transaction by ID`,
      {
        transactionId: data?.id || '[no ID]',
      },
    );

    try {
      if (!data || !data.id || data.id.trim() === '') {
        throw new BadRequestException('Transaction ID is required');
      }

      if (data.id.length < 10) {
        throw new BadRequestException('Invalid transaction ID format');
      }

      const result = await this.queryBus.execute(
        new GetPaymentTransactionQuery(data.id),
      );

      if (!result) {
        this.logger.warn(
          `[PaymentsMicroserviceController] [ReqID: ${requestId}] - Transaction not found`,
          {
            transactionId: data.id,
          },
        );
        throw new NotFoundException(`Transaction with ID ${data.id} not found`);
      }

      this.logger.log(
        `[PaymentsMicroserviceController] [ReqID: ${requestId}] - Transaction retrieved successfully`,
        {
          transactionId: data.id,
        },
      );
      return result;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        `[PaymentsMicroserviceController] [ReqID: ${requestId}] - Unexpected error getting transaction by ID`,
        {
          transactionId: data?.id,
          error: error.message,
          stack: error.stack,
        },
      );
      throw new InternalServerErrorException(
        'Failed to retrieve transaction. Please try again later.',
      );
    }
  }
}

import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import {
  CreateStripePaymentIntentCommand,
  GetPaymentTransactionQuery,
  GetTransactionsByUserQuery,
} from '../../application';
import { StripeWebhookDto, GetTransactionsDto } from '@app/common';
import { CreatePaymentIntentDTO } from '../../domain/dtos/stripe';

@Controller()
export class PaymentsMicroserviceController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @MessagePattern({ cmd: 'create_payment_intent' })
  async createPaymentIntent(@Payload() data: CreatePaymentIntentDTO) {
    return this.commandBus.execute(new CreateStripePaymentIntentCommand(data));
  }

  @MessagePattern({ cmd: 'stripe_webhook' })
  async handleStripeWebhook(
    @Payload() data: StripeWebhookDto,
  ): Promise<{ received: boolean }> {
    // Webhook handling logic is handled by the command handler
    return { received: true };
  }

  @MessagePattern({ cmd: 'get_transactions' })
  async getTransactions(@Payload() data: GetTransactionsDto) {
    return this.queryBus.execute(new GetTransactionsByUserQuery(data.userId));
  }

  @MessagePattern({ cmd: 'get_transaction_by_id' })
  async getTransactionById(@Payload() data: { id: string }) {
    return this.queryBus.execute(new GetPaymentTransactionQuery(data.id));
  }
}

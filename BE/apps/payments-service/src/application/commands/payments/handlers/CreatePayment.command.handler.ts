import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger, BadRequestException } from '@nestjs/common';
import { CreatePaymentCommand } from '../CreatePayment.command';
import { PaymentTransaction } from '../../../../domain/entities';
import { IPaymentTransactionRepository } from '../../../../domain/interfaces';
import { TransactionStatus } from '@app/common';

@CommandHandler(CreatePaymentCommand)
export class CreatePaymentHandler
  implements ICommandHandler<CreatePaymentCommand>
{
  private readonly logger = new Logger(CreatePaymentHandler.name);

  constructor(
    @Inject(IPaymentTransactionRepository)
    private readonly transactionRepo: IPaymentTransactionRepository,
  ) {}

  async execute(command: CreatePaymentCommand): Promise<PaymentTransaction> {
    const { data } = command;
    this.logger.log(
      `Creating payment transaction for user: ${data.userId}, amount: ${data.amount}`,
    );

    // Validate amount
    if (data.amount <= 0) {
      throw new BadRequestException('Payment amount must be greater than 0');
    }

    // Calculate net amount (after platform fee)
    const platformFee = data.platformFee || 0;
    const netAmount = data.amount - platformFee;

    // Create payment transaction
    const transaction = await this.transactionRepo.create({
      type: data.type,
      status: TransactionStatus.PENDING,
      provider: data.provider,
      userId: data.userId,
      sellerId: data.sellerId,
      orderId: data.orderId,
      invoiceId: data.invoiceId,
      amount: data.amount,
      currency: data.currency,
      platformFee,
      netAmount,
      paymentMethodId: data.paymentMethodId,
      paymentMethodType: data.paymentMethodType,
      description: data.description,
    });

    this.logger.log(
      `Payment transaction created: ${transaction.id}`,
    );

    return transaction;
  }
}

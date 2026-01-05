import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { ProcessRefundCommand } from '../ProcessRefund.command';
import { PaymentTransaction } from '../../../../domain/entities';
import { IPaymentTransactionRepository } from '../../../../domain/interfaces';
import { TransactionStatus } from '@app/common';

@CommandHandler(ProcessRefundCommand)
export class ProcessRefundHandler
  implements ICommandHandler<ProcessRefundCommand>
{
  private readonly logger = new Logger(ProcessRefundHandler.name);

  constructor(
    @Inject(IPaymentTransactionRepository)
    private readonly transactionRepo: IPaymentTransactionRepository,
  ) {}

  async execute(command: ProcessRefundCommand): Promise<PaymentTransaction> {
    const { transactionId, refundAmount, refundReason } = command.data;
    this.logger.log(
      `Processing refund for transaction: ${transactionId}, amount: ${refundAmount}`,
    );

    // Get the transaction
    const transaction =
      await this.transactionRepo.findById(transactionId);
    if (!transaction) {
      throw new NotFoundException(
        `Transaction with ID ${transactionId} not found`,
      );
    }

    // Validate transaction status
    if (transaction.status !== TransactionStatus.SUCCEEDED) {
      throw new BadRequestException(
        'Can only refund succeeded transactions',
      );
    }

    // Validate refund amount
    if (refundAmount <= 0 || refundAmount > Number(transaction.amount)) {
      throw new BadRequestException(
        `Refund amount must be between 0 and ${transaction.amount}`,
      );
    }

    // Record refund
    const result = await this.transactionRepo.recordRefund(
      transactionId,
      refundAmount,
      refundReason,
    );

    this.logger.log(
      `Refund processed successfully for transaction: ${transactionId}`,
    );

    return result!;
  }
}

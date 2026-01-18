import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { RpcExceptionHelper } from '@app/common';
import { GetPaymentTransactionQuery } from '../GetPaymentTransaction.query';
import { PaymentTransaction } from '../../../../domain/entities';
import { IPaymentTransactionRepository } from '../../../../domain/interfaces';

@QueryHandler(GetPaymentTransactionQuery)
export class GetPaymentTransactionHandler implements IQueryHandler<GetPaymentTransactionQuery> {
  private readonly logger = new Logger(GetPaymentTransactionHandler.name);

  constructor(
    @Inject(IPaymentTransactionRepository)
    private readonly transactionRepo: IPaymentTransactionRepository,
  ) {}

  async execute(
    query: GetPaymentTransactionQuery,
  ): Promise<PaymentTransaction> {
    const { transactionId } = query;
    this.logger.log(`Getting payment transaction: ${transactionId}`);

    const transaction = await this.transactionRepo.findById(transactionId);
    if (!transaction) {
      throw RpcExceptionHelper.notFound(
        `Transaction with ID ${transactionId} not found`,
      );
    }

    return transaction;
  }
}
